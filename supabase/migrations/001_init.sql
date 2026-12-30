-- Golden Care NC: accounts, care requests, visits, messages, website content
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create type public.app_role as enum ('customer','staff','admin','super_admin');
create type public.request_status as enum ('new','contacted','assessment','accepted','closed','cancelled');
create type public.visit_status as enum ('requested','confirmed','completed','cancelled');
create type public.page_kind as enum ('page','service','location','post');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '' check (length(full_name) <= 120),
  phone text not null default '' check (length(phone) <= 40),
  zip text not null default '' check (length(zip) <= 12),
  role public.app_role not null default 'customer',
  created_at timestamptz not null default now()
);

create function private.current_role() returns public.app_role
language sql stable security definer set search_path = '' as
$$ select role from public.profiles where id = (select auth.uid()) $$;
create function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as
$$ select coalesce((select role in ('staff','admin','super_admin') from public.profiles where id = (select auth.uid())), false) $$;
create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select coalesce((select role in ('admin','super_admin') from public.profiles where id = (select auth.uid())), false) $$;
revoke all on all functions in schema private from public;
grant execute on function private.current_role(), private.is_staff(), private.is_admin() to anon, authenticated;

-- Every sign-up is a customer. Roles are only raised by set_role().
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (new.id, coalesce(new.email,''), left(coalesce(new.raw_user_meta_data->>'full_name',''),120), left(coalesce(new.raw_user_meta_data->>'phone',''),40))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

create function private.sync_user_email() returns trigger
language plpgsql security definer set search_path = '' as $$
begin update public.profiles set email = coalesce(new.email,'') where id = new.id; return new; end $$;
create trigger on_auth_user_email after update of email on auth.users for each row execute function private.sync_user_email();

create table public.pages (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  kind public.page_kind not null default 'page',
  title text not null,
  meta_title text not null default '',
  meta_description text not null default '',
  excerpt text not null default '',
  html text not null default '',
  image text,
  published boolean not null default false,
  sort int not null default 100,
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index pages_kind_idx on public.pages (kind, published, sort);

create table public.care_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  name text not null, email text not null, phone text not null,
  zip text not null default '', service text not null default '', message text not null default '',
  status public.request_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index care_requests_user_idx on public.care_requests (user_id);
create index care_requests_created_idx on public.care_requests (created_at desc);

create table public.request_notes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.care_requests(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  body text not null check (length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index request_notes_request_idx on public.request_notes (request_id);
create index request_notes_author_idx on public.request_notes (author_id);

create table public.visits (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'Care assessment' check (kind in ('Care assessment','Home tour','Phone call','Family meeting')),
  starts_at timestamptz not null,
  status public.visit_status not null default 'requested',
  note text not null default '' check (length(note) <= 1000),
  created_at timestamptz not null default now()
);
create index visits_customer_idx on public.visits (customer_id);
create index visits_starts_idx on public.visits (starts_at);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,
  from_staff boolean not null default false,
  body text not null check (length(body) between 1 and 4000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index messages_customer_idx on public.messages (customer_id, created_at);
create index messages_sender_idx on public.messages (sender_id);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null, relation text not null default '', quote text not null,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.site_settings (
  id boolean primary key default true check (id),
  phone text not null, phone2 text not null default '', phone3 text not null default '',
  email text not null, address text not null, hours text not null default '',
  announcement text not null default ''
);

alter table public.profiles enable row level security;
alter table public.pages enable row level security;
alter table public.care_requests enable row level security;
alter table public.request_notes enable row level security;
alter table public.visits enable row level security;
alter table public.messages enable row level security;
alter table public.testimonials enable row level security;
alter table public.site_settings enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.pages, public.testimonials, public.site_settings to anon, authenticated;
grant insert, update, delete on public.pages, public.testimonials to authenticated;
grant update on public.site_settings to authenticated;
grant select on public.profiles, public.care_requests, public.request_notes, public.visits, public.messages to authenticated;
grant update (full_name, phone, zip) on public.profiles to authenticated;
grant update (status, updated_at) on public.care_requests to authenticated;
grant insert (request_id, author_id, body) on public.request_notes to authenticated;
grant insert (customer_id, kind, starts_at, status, note) on public.visits to authenticated;
grant update (starts_at, status) on public.visits to authenticated;
grant insert (customer_id, sender_id, from_staff, body) on public.messages to authenticated;

create policy "own or staff read" on public.profiles for select to authenticated using (id = (select auth.uid()) or (select private.is_staff()));
create policy "own update" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "public read" on public.pages for select to anon, authenticated using (published or (select private.is_staff()));
create policy "admin insert" on public.pages for insert to authenticated with check ((select private.is_admin()));
create policy "admin update" on public.pages for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin delete" on public.pages for delete to authenticated using ((select private.is_admin()));

create policy "public read" on public.testimonials for select to anon, authenticated using (published or (select private.is_staff()));
create policy "admin insert" on public.testimonials for insert to authenticated with check ((select private.is_admin()));
create policy "admin update" on public.testimonials for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin delete" on public.testimonials for delete to authenticated using ((select private.is_admin()));

create policy "public read" on public.site_settings for select to anon, authenticated using (true);
create policy "admin update" on public.site_settings for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "own or staff read" on public.care_requests for select to authenticated using (user_id = (select auth.uid()) or (select private.is_staff()));
create policy "staff update" on public.care_requests for update to authenticated using ((select private.is_staff())) with check ((select private.is_staff()));

create policy "staff read" on public.request_notes for select to authenticated using ((select private.is_staff()));
create policy "staff insert" on public.request_notes for insert to authenticated with check ((select private.is_staff()) and author_id = (select auth.uid()));

create policy "own or staff read" on public.visits for select to authenticated using (customer_id = (select auth.uid()) or (select private.is_staff()));
create policy "own request or staff" on public.visits for insert to authenticated with check ((customer_id = (select auth.uid()) and status = 'requested' and starts_at > now()) or (select private.is_staff()));
create policy "staff update" on public.visits for update to authenticated using ((select private.is_staff())) with check ((select private.is_staff()));

create policy "own or staff read" on public.messages for select to authenticated using (customer_id = (select auth.uid()) or (select private.is_staff()));
create policy "own or staff send" on public.messages for insert to authenticated with check (
  sender_id = (select auth.uid()) and ((from_staff and (select private.is_staff())) or (not from_staff and customer_id = (select auth.uid()))));

-- Website enquiry form (visitors and signed-in customers)
create function public.submit_request(p_name text, p_email text, p_phone text, p_zip text, p_service text, p_message text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  p_name := trim(p_name); p_email := lower(trim(p_email)); p_phone := trim(p_phone);
  if coalesce(length(p_name),0) not between 2 and 120 then raise exception 'Please enter your name'; end if;
  if p_email is null or length(p_email) > 200 or p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Please enter a valid email address'; end if;
  if coalesce(length(regexp_replace(p_phone,'\D','','g')),0) not between 7 and 15 or length(p_phone) > 40 then raise exception 'Please enter a valid phone number'; end if;
  if (select count(*) from public.care_requests where email = p_email and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from public.care_requests where created_at > now() - interval '10 minutes') >= 40
  then raise exception 'Too many requests. Please call us instead.'; end if;
  insert into public.care_requests (user_id, name, email, phone, zip, service, message)
  values ((select auth.uid()), p_name, p_email, p_phone, left(coalesce(p_zip,''),12), left(coalesce(p_service,''),120), left(coalesce(p_message,''),3000));
end $$;

create function public.cancel_request(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.care_requests set status = 'cancelled', updated_at = now()
  where id = p_id and user_id = (select auth.uid()) and status in ('new','contacted');
end $$;
create function public.cancel_visit(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.visits set status = 'cancelled'
  where id = p_id and customer_id = (select auth.uid()) and status in ('requested','confirmed') and starts_at > now();
end $$;
create function public.mark_read(p_customer uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if private.is_staff() and p_customer <> (select auth.uid()) then
    update public.messages set read_at = now() where customer_id = p_customer and not from_staff and read_at is null;
  elsif p_customer = (select auth.uid()) then
    update public.messages set read_at = now() where customer_id = p_customer and from_staff and read_at is null;
  end if;
end $$;

-- Only a super admin can change roles, and never their own (so one always remains)
create function public.set_role(p_user uuid, p_role public.app_role) returns void language plpgsql security definer set search_path = '' as $$
begin
  if private.current_role() is distinct from 'super_admin' then raise exception 'Only a super admin can change roles'; end if;
  if p_user = (select auth.uid()) then raise exception 'You cannot change your own role'; end if;
  update public.profiles set role = p_role where id = p_user;
end $$;
revoke all on function public.submit_request(text,text,text,text,text,text), public.cancel_request(uuid), public.cancel_visit(uuid), public.mark_read(uuid), public.set_role(uuid, public.app_role) from public, anon, authenticated;
grant execute on function public.submit_request(text,text,text,text,text,text) to anon, authenticated;
grant execute on function public.cancel_request(uuid), public.cancel_visit(uuid), public.mark_read(uuid), public.set_role(uuid, public.app_role) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media','media',true,5242880,array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
create policy "admin upload media" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select private.is_admin()));

insert into public.site_settings (phone, phone2, phone3, email, address, hours)
values ('+1 919 276 2215','+1 919 400 9613','+1 919 594 1696','info@goldencarenc.com','837 Oakwater Drive, Garner, North Carolina 27529','Office: Monday to Friday, 9:00 am to 5:00 pm');

insert into public.profiles (id, email, role)
select id, email, case when email = 'goldencarenc@gmail.com' then 'super_admin'::public.app_role else 'customer'::public.app_role end from auth.users
on conflict (id) do update set role = excluded.role;

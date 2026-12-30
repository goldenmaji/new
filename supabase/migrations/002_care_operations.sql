create extension if not exists btree_gist with schema extensions;

-- Resident and billing records stay locked until a super admin confirms the HIPAA agreement is in place
create table public.compliance (id boolean primary key default true check (id), phi_enabled boolean not null default false, confirmed_by uuid references public.profiles(id) on delete set null, confirmed_at timestamptz);
insert into public.compliance default values;
alter table public.compliance enable row level security;
revoke all on public.compliance from anon, authenticated;
grant select on public.compliance to authenticated;
create policy "staff read" on public.compliance for select to authenticated using ((select private.is_staff()));
create function private.phi_on() returns boolean language sql stable security definer set search_path = '' as
$$ select coalesce((select phi_enabled from public.compliance), false) $$;
create function public.set_phi(p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  if private.current_role() is distinct from 'super_admin' then raise exception 'Only a super admin can change this'; end if;
  update public.compliance set phi_enabled = p_on, confirmed_by = (select auth.uid()), confirmed_at = now() where id;
end $$;

create table public.audit_log (id bigint generated always as identity primary key, at timestamptz not null default now(), actor_id uuid references public.profiles(id) on delete set null, action text not null, table_name text not null, row_id text not null, fields text[] not null default '{}');
create index audit_log_at_idx on public.audit_log (at desc);
create index audit_log_actor_idx on public.audit_log (actor_id);
alter table public.audit_log enable row level security;
revoke all on public.audit_log from anon, authenticated;
grant select on public.audit_log to authenticated;
create policy "admin read" on public.audit_log for select to authenticated using ((select private.is_admin()));

-- Homes and people
create table public.homes (name text not null, address text not null default '', phone text not null default '', license_no text not null default '', license_expires date, capacity int not null default 0 check (capacity >= 0), manager text not null default '', status text not null default 'open', notes text not null default '');
create table public.beds (home_id uuid not null, name text not null, room_type text not null default 'Private', status text not null default 'available', notes text not null default '');
create table public.staff_members (first_name text not null, last_name text not null, position text not null default '', email text not null default '', phone text not null default '', home_id uuid, profile_id uuid references public.profiles(id) on delete set null, employment text not null default 'Full time', hired_on date, status text not null default 'active', emergency_contact text not null default '', notes text not null default '');
create table public.credentials (staff_id uuid not null, kind text not null, issued_on date, expires_on date, reference text not null default '', file text, notes text not null default '');
create table public.shifts (home_id uuid not null, staff_id uuid, role text not null default 'Caregiver', starts_at timestamptz not null, ends_at timestamptz not null, clock_in timestamptz, clock_out timestamptz, status text not null default 'scheduled', notes text not null default '', check (ends_at > starts_at and ends_at <= starts_at + interval '36 hours'));
create table public.applicants (name text not null, email text not null, phone text not null, position text not null default '', about text not null default '', status text not null default 'new', interview_at timestamptz, notes text not null default '');

-- Residents (protected health information)
create table public.residents (first_name text not null, last_name text not null, record_no text not null default '', date_of_birth date, gender text not null default '', race text not null default '', marital_status text not null default '', status text not null default 'waitlist', bed_id uuid, admitted_on date, discharged_on date, family_id uuid references public.profiles(id) on delete set null, guardian_name text not null default '', guardian_phone text not null default '', guardian_email text not null default '', emergency_name text not null default '', emergency_phone text not null default '', physician text not null default '', physician_phone text not null default '', hospital text not null default '', payer text not null default '', member_id text not null default '', care_manager text not null default '', diagnosis text not null default '', allergies text not null default '', diet text not null default '', mobility text not null default '', emergency_consent_on date, notes text not null default '');
create table public.care_plans (resident_id uuid not null, title text not null, status text not null default 'draft', assessed_on date, starts_on date, review_on date, strengths_needs text not null default '', goals text not null default '', strategies text not null default '', responsible text not null default '', consent text not null default 'Not yet signed', notes text not null default '');
create table public.daily_notes (resident_id uuid not null, noted_at timestamptz not null default now(), shift text not null default 'First', category text not null default 'General', body text not null, staff_id uuid, share boolean not null default false);
create table public.medications (resident_id uuid not null, name text not null, strength text not null default '', quantity text not null default '', instructions text not null, times text not null default '', prescriber text not null default '', controlled boolean not null default false, starts_on date, ends_on date, status text not null default 'active', notes text not null default '');
create table public.med_administrations (medication_id uuid not null, due_at timestamptz not null, given_at timestamptz, given_by text not null default '', result text not null default 'given', notes text not null default '');
create table public.med_disposals (resident_id uuid not null, medication text not null, strength text not null default '', quantity text not null, disposed_on date not null, method text not null, disposed_by text not null, witness text not null, notes text not null default '');
create table public.incidents (resident_id uuid, home_id uuid, occurred_at timestamptz not null, learned_at timestamptz not null, level text not null default 'Level I', kind text not null, description text not null, action_taken text not null default '', guardian_notified_at timestamptz, reported_at timestamptz, report_no text not null default '', corrective text not null default '', status text not null default 'open');
create table public.appointments (resident_id uuid not null, kind text not null default 'Doctor', provider text not null default '', starts_at timestamptz not null, address text not null default '', transport text not null default 'Golden Care', status text not null default 'scheduled', outcome text not null default '', share boolean not null default false);
create table public.resident_documents (resident_id uuid not null, title text not null, kind text not null default 'Other', signed_on date, expires_on date, file text, share boolean not null default false, notes text not null default '');

-- Billing
create table public.authorizations (resident_id uuid not null, service text not null, code text not null default '', payer text not null default '', auth_no text not null default '', units numeric(10,2) not null default 0, units_used numeric(10,2) not null default 0, starts_on date, ends_on date, status text not null default 'active', notes text not null default '');
create table public.invoices (number text not null, resident_id uuid not null, bill_to text not null default '', issued_on date not null default current_date, due_on date, description text not null default '', amount numeric(12,2) not null check (amount >= 0), status text not null default 'draft', notes text not null default '');
create table public.payments (invoice_id uuid not null, paid_on date not null default current_date, amount numeric(12,2) not null check (amount > 0), method text not null default 'Check', reference text not null default '', notes text not null default '');
create table public.expenses (spent_on date not null default current_date, category text not null default 'Other', vendor text not null default '', amount numeric(12,2) not null check (amount >= 0), home_id uuid, file text, notes text not null default '');

-- Daily operations
create table public.tasks (title text not null, details text not null default '', staff_id uuid, home_id uuid, due_on date, priority text not null default 'normal', status text not null default 'to do');
create table public.drills (home_id uuid not null, kind text not null default 'Fire', shift text not null default 'First', held_at timestamptz not null, minutes numeric(6,1), staff_present text not null default '', description text not null default '', result text not null default 'passed');
create table public.maintenance (home_id uuid not null, title text not null, details text not null default '', priority text not null default 'normal', vendor text not null default '', cost numeric(12,2), due_on date, status text not null default 'open');
create table public.supplies (name text not null, home_id uuid, category text not null default 'Household', quantity numeric(10,2) not null default 0, reorder_at numeric(10,2) not null default 0, supplier text not null default '', notes text not null default '');
create table public.vehicles (name text not null, plate text not null default '', home_id uuid, inspection_expires date, insurance_expires date, registration_expires date, mileage int, status text not null default 'in service', notes text not null default '');
create table public.complaints (received_on date not null default current_date, from_name text not null default '', contact text not null default '', home_id uuid, subject text not null, details text not null default '', resolution text not null default '', resolved_on date, status text not null default 'open');
create table public.partners (name text not null, kind text not null default 'Care manager', contact_name text not null default '', phone text not null default '', email text not null default '', last_contact_on date, next_contact_on date, status text not null default 'active', notes text not null default '');
create table public.documents (title text not null, category text not null default 'Policy', home_id uuid, reviewed_on date, expires_on date, file text, notes text not null default '');

-- Website content and staff tools
create table public.hero_slides (title text not null, text text not null default '', image text, alt text not null default '', button text not null default 'Schedule a care assessment', link text not null default '/contact-us' check (link ~ '^/([^/]|$)'), sort int not null default 100, published boolean not null default true);
create table public.faqs (question text not null, answer text not null, sort int not null default 100, published boolean not null default true);
create table public.team_profiles (name text not null, role text not null default '', bio text not null default '', image text, sort int not null default 100, published boolean not null default false);
create table public.jobs (title text not null, kind text not null default 'Full time', location text not null default 'Garner, NC', pay text not null default '', summary text not null default '', duties text not null default '', needs text not null default '', closes_on date, published boolean not null default false);
create table public.announcements (title text not null, body text not null, audience text not null default 'Staff', starts_on date not null default current_date, ends_on date);
create table public.activities (home_id uuid not null, title text not null, kind text not null default 'Activity', starts_at timestamptz not null, ends_at timestamptz, details text not null default '', share boolean not null default true);
create table public.time_off (staff_id uuid not null, kind text not null default 'Vacation', starts_on date not null, ends_on date not null, reason text not null default '', status text not null default 'requested', check (ends_on >= starts_on));
create table public.mileage (staff_id uuid not null, vehicle_id uuid, driven_on date not null default current_date, purpose text not null default '', miles numeric(8,1) not null check (miles > 0), notes text not null default '');
create table public.visitors (home_id uuid not null, name text not null, reason text not null default 'Family visit', arrived_at timestamptz not null default now(), left_at timestamptz, notes text not null default '');
create table public.vitals (resident_id uuid not null, taken_at timestamptz not null default now(), blood_pressure text not null default '', pulse int, temperature numeric(4,1), oxygen int, weight numeric(5,1), taken_by text not null default '', notes text not null default '');

create function private.touch() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at := now(); return new; end $$;
create function private.audit() returns trigger language plpgsql security definer set search_path = '' as $$
declare o jsonb := case when tg_op = 'INSERT' then '{}' else to_jsonb(old) end; n jsonb := case when tg_op = 'DELETE' then '{}' else to_jsonb(new) end;
begin
  insert into public.audit_log (actor_id, action, table_name, row_id, fields)
  values ((select p.id from public.profiles p where p.id = (select auth.uid())), lower(tg_op), tg_table_name, coalesce(n->>'id', o->>'id', n->>'slug', o->>'slug', ''),
    case when tg_op = 'UPDATE' then array(select k from jsonb_object_keys(n) k where n->k is distinct from o->k and k <> 'updated_at') else '{}' end);
  return null;
end $$;

do $$
declare t text;
  care text[] := array['residents','care_plans','daily_notes','medications','med_administrations','med_disposals','incidents','appointments','resident_documents','vitals'];
  bill text[] := array['authorizations','invoices','payments'];
  team text[] := array['tasks','drills','maintenance','supplies','vehicles','complaints','partners','mileage','visitors','activities'];
  office text[] := array['homes','beds','staff_members','shifts','documents','hero_slides','faqs','team_profiles','jobs','announcements','time_off'];
  hr text[] := array['credentials','applicants','expenses'];
  rd text; wr text;
begin
  foreach t in array care || bill || team || office || hr loop
    execute format('alter table public.%I add column id uuid primary key default gen_random_uuid(), add column created_at timestamptz not null default now(), add column updated_at timestamptz not null default now(), add column created_by uuid default auth.uid() references public.profiles(id) on delete set null', t);
    execute format('create index %I on public.%I (created_by)', t || '_created_by_idx', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create trigger touch before update on public.%I for each row execute function private.touch()', t);
    execute format('create trigger audit after insert or update or delete on public.%I for each row execute function private.audit()', t);
    rd := case when t = any(bill || hr) then '(select private.is_admin())' else '(select private.is_staff())' end;
    wr := case when t = any(care) then '(select private.is_staff()) and (select private.phi_on())'
               when t = any(bill) then '(select private.is_admin()) and (select private.phi_on())'
               when t = any(team) then '(select private.is_staff())' else '(select private.is_admin())' end;
    execute format('create policy "team read" on public.%I for select to authenticated using (%s)', t, rd);
    execute format('create policy "team insert" on public.%I for insert to authenticated with check (%s)', t, wr);
    execute format('create policy "team update" on public.%I for update to authenticated using (%s) with check (%s)', t, wr, wr);
    execute format('create policy "admin delete" on public.%I for delete to authenticated using ((select private.is_admin()))', t);
  end loop;
end $$;

-- Links. Records that must be kept block deletion of the resident or home they belong to.
do $$
declare r record;
begin
  for r in select * from (values
    ('beds','home_id','homes','restrict'),('staff_members','home_id','homes','set null'),('credentials','staff_id','staff_members','cascade'),('shifts','home_id','homes','restrict'),('shifts','staff_id','staff_members','set null'),
    ('residents','bed_id','beds','set null'),('care_plans','resident_id','residents','restrict'),('daily_notes','resident_id','residents','restrict'),('daily_notes','staff_id','staff_members','set null'),('medications','resident_id','residents','restrict'),
    ('med_administrations','medication_id','medications','restrict'),('med_disposals','resident_id','residents','restrict'),('incidents','resident_id','residents','restrict'),('incidents','home_id','homes','restrict'),('appointments','resident_id','residents','restrict'),
    ('resident_documents','resident_id','residents','restrict'),('authorizations','resident_id','residents','restrict'),('invoices','resident_id','residents','restrict'),('payments','invoice_id','invoices','restrict'),('expenses','home_id','homes','set null'),
    ('tasks','staff_id','staff_members','set null'),('tasks','home_id','homes','set null'),('drills','home_id','homes','restrict'),('maintenance','home_id','homes','restrict'),('supplies','home_id','homes','set null'),('vehicles','home_id','homes','set null'),('complaints','home_id','homes','set null'),('documents','home_id','homes','set null'),
    ('activities','home_id','homes','cascade'),('time_off','staff_id','staff_members','cascade'),('mileage','staff_id','staff_members','cascade'),('mileage','vehicle_id','vehicles','set null'),('visitors','home_id','homes','restrict'),('vitals','resident_id','residents','restrict')
  ) v(t,c,ref,act) loop
    execute format('alter table public.%I add foreign key (%I) references public.%I(id) on delete %s', r.t, r.c, r.ref, r.act);
    execute format('create index %I on public.%I (%I)', r.t || '_' || r.c || '_idx', r.t, r.c);
  end loop;
end $$;
create index staff_members_profile_idx on public.staff_members (profile_id);
create index residents_family_idx on public.residents (family_id);
create index shifts_starts_idx on public.shifts (starts_at);
create unique index invoices_number_key on public.invoices (number);
create unique index residents_one_per_bed on public.residents (bed_id) where status in ('active','on leave');
alter table public.shifts add constraint shifts_no_overlap exclude using gist (staff_id with =, tstzrange(starts_at, ends_at) with &&) where (staff_id is not null and status <> 'cancelled');

-- An invoice is marked paid when its payments cover it
create function private.settle_invoice() returns trigger language plpgsql security definer set search_path = '' as $$
declare i uuid := coalesce(new.invoice_id, old.invoice_id);
begin
  update public.invoices v set status = case when s.total >= v.amount then 'paid' when s.total > 0 then 'part paid' else 'sent' end
  from (select coalesce(sum(amount),0) total from public.payments where invoice_id = i) s
  where v.id = i and v.status in ('sent','part paid','paid');
  return null;
end $$;
create trigger settle after insert or update or delete on public.payments for each row execute function private.settle_invoice();

-- Families see only what staff share about the resident linked to their account
create function private.my_resident(p uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.residents where id = p and family_id = (select auth.uid())) $$;
create function private.my_file(p text) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.resident_documents d join public.residents r on r.id = d.resident_id where d.file = p and d.share and r.family_id = (select auth.uid())) $$;
create policy "family read" on public.daily_notes for select to authenticated using (share and private.my_resident(resident_id));
create policy "family read" on public.appointments for select to authenticated using (share and private.my_resident(resident_id));
create policy "family read" on public.resident_documents for select to authenticated using (share and private.my_resident(resident_id));
create policy "family read" on public.invoices for select to authenticated using (status not in ('draft','void') and private.my_resident(resident_id));
create policy "family read" on public.payments for select to authenticated using (exists (select 1 from public.invoices i where i.id = invoice_id and private.my_resident(i.resident_id)));
create function public.my_residents() returns table (id uuid, name text, status text, home text, room text, admitted_on date) language sql stable security definer set search_path = '' as
$$ select r.id, r.first_name || ' ' || r.last_name, r.status, h.name, b.name, r.admitted_on from public.residents r left join public.beds b on b.id = r.bed_id left join public.homes h on h.id = b.home_id where r.family_id = (select auth.uid()) $$;

create function private.my_home(p uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.residents r join public.beds b on b.id = r.bed_id where b.home_id = p and r.family_id = (select auth.uid())) $$;
create policy "family read" on public.activities for select to authenticated using (share and private.my_home(home_id));
create policy "family read" on public.announcements for select to authenticated using (audience in ('Families','Everyone') and starts_on <= current_date and (ends_on is null or ends_on >= current_date));

-- Website visitors read published content only
do $$
declare t text;
begin
  foreach t in array array['hero_slides','faqs','team_profiles','jobs'] loop
    execute format('grant select on public.%I to anon', t);
    execute format('create policy "public read" on public.%I for select to anon, authenticated using (published)', t);
  end loop;
end $$;

-- Families send a review, which stays hidden until an admin approves it. Staff ask for time off.
create function public.submit_review(p_relation text, p_quote text) returns void language plpgsql security definer set search_path = '' as $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = (select auth.uid());
  if p.id is null then raise exception 'Please sign in first'; end if;
  if coalesce(length(trim(p_quote)),0) not between 20 and 1500 then raise exception 'Please write between 20 and 1500 characters'; end if;
  if exists (select 1 from public.audit_log where actor_id = p.id and table_name = 'testimonials' and at > now() - interval '1 day') then raise exception 'You already sent a review today. Thank you.'; end if;
  insert into public.testimonials (name, relation, quote) values (coalesce(nullif(p.full_name,''),'Family member'), left(coalesce(p_relation,''),120), trim(p_quote));
end $$;
create function public.request_time_off(p_kind text, p_from date, p_to date, p_reason text) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid;
begin
  select id into s from public.staff_members where profile_id = (select auth.uid()) and status <> 'left' limit 1;
  if s is null or not private.is_staff() then raise exception 'Your login is not linked to the staff directory yet'; end if;
  if p_from is null or p_to is null or p_to < p_from or p_from < current_date then raise exception 'Please check the dates'; end if;
  insert into public.time_off (staff_id, kind, starts_on, ends_on, reason) values (s, case when p_kind in ('Vacation','Sick','Family','Unpaid') then p_kind else 'Vacation' end, p_from, p_to, left(coalesce(p_reason,''),500));
end $$;

-- Staff clock in and out of their own shifts
create function public.clock(p_shift uuid) returns void language plpgsql security definer set search_path = '' as $$
declare s public.shifts;
begin
  select x.* into s from public.shifts x join public.staff_members m on m.id = x.staff_id where x.id = p_shift and m.profile_id = (select auth.uid()) and x.status in ('scheduled','in progress');
  if s.id is null or not private.is_staff() then raise exception 'That shift is not yours'; end if;
  if s.clock_in is null then
    if now() < s.starts_at - interval '1 hour' or now() > s.ends_at then raise exception 'You can clock in from one hour before the shift until it ends'; end if;
    update public.shifts set clock_in = now(), status = 'in progress' where id = p_shift;
  elsif s.clock_out is null then update public.shifts set clock_out = now(), status = 'completed' where id = p_shift;
  end if;
end $$;

-- Public forms
alter table public.care_requests add column source text not null default 'website', add column relationship text not null default '';
create function private.check_contact(p_name text, p_email text, p_phone text) returns void language plpgsql immutable set search_path = '' as $$
begin
  if coalesce(length(p_name),0) not between 2 and 120 then raise exception 'Please enter your name'; end if;
  if p_email is null or length(p_email) > 200 or p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Please enter a valid email address'; end if;
  if coalesce(length(regexp_replace(p_phone,'\D','','g')),0) not between 7 and 15 or length(p_phone) > 40 then raise exception 'Please enter a valid phone number'; end if;
end $$;
create function public.submit_application(p_name text, p_email text, p_phone text, p_position text, p_about text) returns void language plpgsql security definer set search_path = '' as $$
begin
  p_name := trim(p_name); p_email := lower(trim(p_email)); p_phone := trim(p_phone);
  perform private.check_contact(p_name, p_email, p_phone);
  if (select count(*) from public.applicants where email = p_email and created_at > now() - interval '1 day') >= 3 or (select count(*) from public.applicants where created_at > now() - interval '10 minutes') >= 30 then raise exception 'Too many applications. Please call us instead.'; end if;
  insert into public.applicants (name, email, phone, position, about, created_by) values (p_name, p_email, p_phone, left(coalesce(p_position,''),120), left(coalesce(p_about,''),3000), null);
end $$;
create function public.submit_referral(p_name text, p_email text, p_phone text, p_organization text, p_service text, p_message text) returns void language plpgsql security definer set search_path = '' as $$
begin
  p_name := trim(p_name); p_email := lower(trim(p_email)); p_phone := trim(p_phone);
  perform private.check_contact(p_name, p_email, p_phone);
  if (select count(*) from public.care_requests where email = p_email and created_at > now() - interval '1 hour') >= 10 or (select count(*) from public.care_requests where created_at > now() - interval '10 minutes') >= 40 then raise exception 'Too many referrals. Please call us instead.'; end if;
  insert into public.care_requests (user_id, name, email, phone, service, message, source, relationship)
  values ((select auth.uid()), p_name, p_email, p_phone, left(coalesce(p_service,''),120), left(coalesce(p_message,''),3000), 'referral', left(coalesce(p_organization,''),120));
end $$;

-- Full add, edit and delete on the first set of tables
grant insert, update, delete on public.care_requests, public.visits to authenticated;
grant delete on public.messages, public.request_notes to authenticated;
create policy "staff insert" on public.care_requests for insert to authenticated with check ((select private.is_staff()));
create policy "admin delete" on public.care_requests for delete to authenticated using ((select private.is_admin()));
create policy "admin delete" on public.visits for delete to authenticated using ((select private.is_admin()));
create policy "admin delete" on public.messages for delete to authenticated using ((select private.is_admin()));
create policy "admin delete" on public.request_notes for delete to authenticated using ((select private.is_admin()));
create policy "admin update" on public.profiles for update to authenticated using ((select private.is_admin()) and role = 'customer') with check ((select private.is_admin()) and role = 'customer');
create trigger audit after insert or update or delete on public.care_requests for each row execute function private.audit();
create trigger audit after insert or update or delete on public.visits for each row execute function private.audit();
create trigger audit after insert or update or delete on public.pages for each row execute function private.audit();
create trigger audit after insert or update or delete on public.testimonials for each row execute function private.audit();
create trigger audit after update or delete on public.profiles for each row execute function private.audit();
create function public.delete_customers(p_ids uuid[]) returns int language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if private.current_role() is distinct from 'super_admin' then raise exception 'Only a super admin can delete accounts'; end if;
  delete from auth.users u using public.profiles p where p.id = u.id and p.role = 'customer' and u.id = any(p_ids);
  get diagnostics n = row_count; return n;
end $$;

revoke all on function public.submit_review(text,text), public.request_time_off(text,date,date,text), public.set_phi(boolean), public.my_residents(), public.clock(uuid), public.delete_customers(uuid[]), public.submit_application(text,text,text,text,text), public.submit_referral(text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.submit_review(text,text), public.request_time_off(text,date,date,text), public.set_phi(boolean), public.my_residents(), public.clock(uuid), public.delete_customers(uuid[]) to authenticated;
grant execute on function public.submit_application(text,text,text,text,text), public.submit_referral(text,text,text,text,text,text) to anon, authenticated;
revoke all on function private.phi_on(), private.my_resident(uuid), private.my_home(uuid), private.my_file(text), private.touch(), private.audit(), private.settle_invoice(), private.check_contact(text,text,text) from public;
grant execute on function private.phi_on(), private.my_resident(uuid), private.my_home(uuid), private.my_file(text) to authenticated;

-- Private files
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('files','files',false,10485760,array['application/pdf','image/jpeg','image/png','image/webp','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']) on conflict (id) do nothing;
create policy "files read" on storage.objects for select to authenticated using (bucket_id = 'files' and ((select private.is_admin()) or ((select private.is_staff()) and (name like 'phi/%' or name like 'office/documents/%')) or private.my_file(name)));
create policy "files upload" on storage.objects for insert to authenticated with check (bucket_id = 'files' and ((name like 'office/%' and (select private.is_admin())) or (name like 'phi/%' and (select private.is_staff()) and (select private.phi_on()))));
create policy "files delete" on storage.objects for delete to authenticated using (bucket_id = 'files' and (select private.is_admin()));

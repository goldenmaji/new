-- One trip instead of many. These run with the caller's own rights, so row level security still applies.
create function public.dash_boot() returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('profile', to_jsonb(p), 'phi', coalesce((select phi_enabled from public.compliance), false),
    'counts', case when p.role = 'customer' then jsonb_build_object('messages', (select count(*) from public.messages where customer_id = p.id and from_staff and read_at is null))
      else jsonb_build_object('requests', (select count(*) from public.care_requests where status = 'new'), 'visits', (select count(*) from public.visits where status = 'requested'),
        'messages', (select count(*) from public.messages where not from_staff and read_at is null), 'applicants', (select count(*) from public.applicants where status = 'new'), 'time-off', (select count(*) from public.time_off where status = 'requested')) end)
  from public.profiles p where p.id = (select auth.uid())
$$;

create function public.dash_home(p_days int, p_today date, p_quarter timestamptz) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'reqs', (select coalesce(jsonb_agg(jsonb_build_object('service', service, 'created_at', created_at)), '[]') from (select service, created_at from public.care_requests where created_at >= now() - make_interval(days => p_days) limit 5000) x),
    'latest', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select id, name, phone, service, status, created_at from public.care_requests order by created_at desc limit 6) x),
    'customers', (select count(*) from public.profiles where role = 'customer'),
    'visits', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select v.id, v.customer_id, v.kind, v.starts_at, v.status, coalesce(nullif(p.full_name,''), p.email) who from public.visits v join public.profiles p on p.id = v.customer_id where v.starts_at >= now() and v.status <> 'cancelled' order by v.starts_at limit 100) x),
    'beds', (select count(*) from public.beds where status <> 'out of use'),
    'full', (select count(*) from public.residents where status in ('active','on leave') and bed_id is not null),
    'shifts', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select s.id, s.starts_at, s.status, h.name home, m.first_name || ' ' || m.last_name who from public.shifts s join public.homes h on h.id = s.home_id left join public.staff_members m on m.id = s.staff_id where s.starts_at <= now() + interval '12 hours' and s.ends_at >= now() and s.status <> 'cancelled' order by s.starts_at limit 8) x),
    'notices', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select id, title, body from public.announcements where audience in ('Staff','Everyone') and starts_on <= p_today and (ends_on is null or ends_on >= p_today) order by starts_on desc limit 3) x),
    'expiring', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (
      select * from (
        select 'care-plans' mod, c.id, r.first_name || ' ' || r.last_name who, c.title name, 'Next review' label, c.review_on on_date from public.care_plans c join public.residents r on r.id = c.resident_id where c.status = 'active'
        union all select 'resident-files', d.id, r.first_name || ' ' || r.last_name, d.title, 'Expires', d.expires_on from public.resident_documents d join public.residents r on r.id = d.resident_id
        union all select 'homes', id, '', name, 'License expires', license_expires from public.homes where status <> 'closed'
        union all select 'credentials', c.id, m.first_name || ' ' || m.last_name, c.kind, 'Expires', c.expires_on from public.credentials c join public.staff_members m on m.id = c.staff_id where m.status <> 'left'
        union all select 'vehicles', id, '', name, 'Inspection expires', inspection_expires from public.vehicles where status <> 'retired'
        union all select 'vehicles', id, '', name, 'Insurance expires', insurance_expires from public.vehicles where status <> 'retired'
        union all select 'vehicles', id, '', name, 'Registration expires', registration_expires from public.vehicles where status <> 'retired'
        union all select 'documents', id, '', title, 'Expires', expires_on from public.documents
        union all select 'authorizations', a.id, r.first_name || ' ' || r.last_name, a.service, 'Ends', a.ends_on from public.authorizations a join public.residents r on r.id = a.resident_id where a.status = 'active'
      ) e where on_date <= p_today + 30 order by on_date limit 80) x),
    'incidents', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select id, kind, level, learned_at from public.incidents where level <> 'Level I' and reported_at is null limit 30) x),
    'tasks', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select id, title, due_on from public.tasks where status <> 'done' and due_on <= p_today order by due_on limit 30) x),
    'supplies', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select id, name, quantity from public.supplies where reorder_at > 0 and quantity <= reorder_at limit 30) x),
    'overdue', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select id, number, due_on from public.invoices where status in ('sent','part paid') and due_on < p_today limit 30) x),
    'open_shifts', (select count(*) from public.shifts where staff_id is null and status = 'scheduled' and starts_at between now() and now() + interval '7 days'),
    'drills', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select h.name, 6 - (select count(distinct (d.kind, d.shift)) from public.drills d where d.home_id = h.id and d.held_at >= p_quarter) missing from public.homes h where h.status = 'open' order by h.name) x where missing > 0))
$$;
revoke all on function public.dash_boot(), public.dash_home(int, date, timestamptz) from public, anon, authenticated;
grant execute on function public.dash_boot(), public.dash_home(int, date, timestamptz) to authenticated;

create index messages_unread_idx on public.messages (customer_id) where read_at is null;
create index care_requests_status_idx on public.care_requests (status, created_at desc);
create index shifts_ends_idx on public.shifts (ends_at);
create index visits_status_idx on public.visits (status);

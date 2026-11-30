begin;

create extension if not exists pgcrypto;

create type public.certificate_status as enum ('draft', 'active', 'revoked');
create type public.delivery_status as enum ('not_requested', 'queued', 'sent', 'failed');
create type public.bulk_job_status as enum ('processing', 'completed', 'completed_with_errors', 'failed');

create table public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.bulk_jobs (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  file_hash text not null unique check (file_hash ~ '^[a-f0-9]{64}$'),
  total_rows integer not null check (total_rows between 1 and 500),
  successful_rows integer not null default 0,
  failed_rows integer not null default 0,
  status public.bulk_job_status not null default 'processing',
  error_summary text,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_id text not null,
  qr_token_hash text not null unique check (qr_token_hash ~ '^[a-f0-9]{64}$'),
  candidate_name text not null check (char_length(candidate_name) between 2 and 120),
  candidate_email text,
  designation text not null check (char_length(designation) between 2 and 120),
  department text,
  internship_start date not null,
  internship_end date not null,
  issue_date date not null,
  project_name text,
  status public.certificate_status not null default 'draft',
  delivery_status public.delivery_status not null default 'not_requested',
  internal_notes text,
  confidential_revocation_reason text,
  original_file_path text,
  issued_file_path text,
  replaced_by_id uuid references public.certificates(id),
  bulk_job_id uuid references public.bulk_jobs(id),
  source_row integer,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  issued_at timestamptz,
  revoked_at timestamptz,
  constraint certificates_date_order check (internship_end >= internship_start),
  constraint certificates_id_shape check (certificate_id ~ '^BT-(DEMO|INT)-[0-9]{4}(-[A-Z2-9]{4}){3}$'),
  constraint bulk_source_unique unique nulls not distinct (bulk_job_id, source_row)
);

create unique index certificates_id_case_insensitive on public.certificates (upper(certificate_id));
create index certificates_status_issue_date on public.certificates (status, issue_date desc);
create index certificates_candidate_search on public.certificates using gin (to_tsvector('simple', candidate_name || ' ' || certificate_id));

create table public.verification_logs (
  id bigint generated always as identity primary key,
  certificate_id uuid references public.certificates(id) on delete set null,
  lookup_method text not null check (lookup_method in ('certificate_id', 'qr')),
  outcome text not null check (outcome in ('verified', 'revoked', 'not_found', 'rate_limited', 'error')),
  lookup_fingerprint text not null,
  ip_prefix_hash text,
  user_agent text,
  created_at timestamptz not null default now()
);
create index verification_logs_created_at on public.verification_logs (created_at desc);
create index verification_logs_certificate on public.verification_logs (certificate_id, created_at desc);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

create table public.email_events (
  id bigint generated always as identity primary key,
  certificate_id uuid not null references public.certificates(id) on delete cascade,
  event_type text not null check (event_type in ('queued', 'sent', 'failed', 'retry')),
  provider_message_id text,
  error_code text,
  created_at timestamptz not null default now()
);

create or replace function public.is_authorized_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admin_profiles where user_id = auth.uid()); $$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$ begin new.updated_at = now(); return new; end; $$;
create trigger certificates_touch_updated_at before update on public.certificates for each row execute function public.touch_updated_at();

create or replace function public.guard_issued_certificate_changes()
returns trigger language plpgsql set search_path = public as $$
begin
  if old.status in ('active', 'revoked') and (
    new.candidate_name is distinct from old.candidate_name or new.designation is distinct from old.designation or
    new.internship_start is distinct from old.internship_start or new.internship_end is distinct from old.internship_end
  ) then raise exception 'Issued identity and internship fields require replacement workflow'; end if;
  if old.status = 'revoked' and new.status <> 'revoked' then raise exception 'Revoked certificates cannot be reactivated'; end if;
  return new;
end; $$;
create trigger certificates_guard_history before update on public.certificates for each row execute function public.guard_issued_certificate_changes();

create or replace function public.audit_certificate_changes()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_logs(actor_id, action, entity_type, entity_id, before_data, after_data)
  values (auth.uid(), lower(tg_op), 'certificate', coalesce(new.id, old.id), case when tg_op <> 'INSERT' then to_jsonb(old) else null end, case when tg_op <> 'DELETE' then to_jsonb(new) else null end);
  return coalesce(new, old);
end; $$;
create trigger certificates_audit after insert or update or delete on public.certificates for each row execute function public.audit_certificate_changes();

create or replace function public.verify_certificate_by_id(lookup_id text)
returns table(record_id uuid, certificate_id text, candidate_name text, designation text, department text, internship_start date, internship_end date, issue_date date, status public.certificate_status)
language plpgsql security definer set search_path = public as $$
declare matched public.certificates%rowtype;
begin
  select * into matched from public.certificates c where upper(c.certificate_id) = upper(trim(lookup_id)) and c.status in ('active', 'revoked') limit 1;
  insert into public.verification_logs(certificate_id, lookup_method, outcome, lookup_fingerprint)
  values (matched.id, 'certificate_id', case when matched.id is null then 'not_found' when matched.status = 'revoked' then 'revoked' else 'verified' end, encode(digest(upper(trim(lookup_id)), 'sha256'), 'hex'));
  if matched.id is not null then return query select matched.id, matched.certificate_id, matched.candidate_name, matched.designation, matched.department, matched.internship_start, matched.internship_end, matched.issue_date, matched.status; end if;
end; $$;

create or replace function public.verify_certificate_by_qr_hash(lookup_hash text)
returns table(record_id uuid, certificate_id text, candidate_name text, designation text, department text, internship_start date, internship_end date, issue_date date, status public.certificate_status)
language plpgsql security definer set search_path = public as $$
declare matched public.certificates%rowtype;
begin
  select * into matched from public.certificates c where c.qr_token_hash = lookup_hash and c.status in ('active', 'revoked') limit 1;
  insert into public.verification_logs(certificate_id, lookup_method, outcome, lookup_fingerprint)
  values (matched.id, 'qr', case when matched.id is null then 'not_found' when matched.status = 'revoked' then 'revoked' else 'verified' end, lookup_hash);
  if matched.id is not null then return query select matched.id, matched.certificate_id, matched.candidate_name, matched.designation, matched.department, matched.internship_start, matched.internship_end, matched.issue_date, matched.status; end if;
end; $$;

create or replace function public.revoke_certificate(target_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_authorized_admin() then raise exception 'not authorized'; end if;
  update public.certificates set status = 'revoked', revoked_at = now() where id = target_id and status = 'active';
  if not found then raise exception 'active certificate not found'; end if;
end; $$;

create or replace function public.activate_replacement(old_id uuid, new_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_authorized_admin() then raise exception 'not authorized'; end if;
  if not exists (select 1 from public.certificates where id = old_id and status = 'active') then raise exception 'active original not found'; end if;
  if not exists (select 1 from public.certificates where id = new_id and status = 'draft') then raise exception 'draft replacement not found'; end if;
  update public.certificates set status = 'active', issued_at = now() where id = new_id;
  update public.certificates set status = 'revoked', revoked_at = now(), replaced_by_id = new_id where id = old_id;
end; $$;

alter table public.admin_profiles enable row level security;
alter table public.bulk_jobs enable row level security;
alter table public.certificates enable row level security;
alter table public.verification_logs enable row level security;
alter table public.audit_logs enable row level security;
alter table public.email_events enable row level security;

create policy admin_certificates_all on public.certificates for all using (public.is_authorized_admin()) with check (public.is_authorized_admin());
create policy admin_bulk_jobs_all on public.bulk_jobs for all using (public.is_authorized_admin()) with check (public.is_authorized_admin());
create policy admin_verification_logs_select on public.verification_logs for select using (public.is_authorized_admin());
create policy admin_audit_logs_select on public.audit_logs for select using (public.is_authorized_admin());
create policy admin_email_events_all on public.email_events for all using (public.is_authorized_admin()) with check (public.is_authorized_admin());
create policy own_admin_profile_read on public.admin_profiles for select using (user_id = auth.uid());

revoke all on public.certificates, public.admin_profiles, public.bulk_jobs, public.verification_logs, public.audit_logs, public.email_events from anon;
grant execute on function public.verify_certificate_by_id(text) to anon, authenticated;
grant execute on function public.verify_certificate_by_qr_hash(text) to anon, authenticated;
grant execute on function public.revoke_certificate(uuid) to authenticated;
grant execute on function public.activate_replacement(uuid, uuid) to authenticated;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('certificate-originals', 'certificate-originals', false, 10485760, array['application/pdf']), ('certificate-issued', 'certificate-issued', false, 10485760, array['application/pdf'])
on conflict (id) do nothing;

create policy admin_storage_read on storage.objects for select using (bucket_id in ('certificate-originals', 'certificate-issued') and public.is_authorized_admin());
create policy admin_storage_insert on storage.objects for insert with check (bucket_id in ('certificate-originals', 'certificate-issued') and public.is_authorized_admin());
create policy admin_storage_delete on storage.objects for delete using (bucket_id in ('certificate-originals', 'certificate-issued') and public.is_authorized_admin());

commit;

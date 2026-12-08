-- ============================================================================
-- Migration: Remove Karyawan Role, Employees, Role Tokens & Admin Vault
-- Leave ONLY 'admin' and 'user' + enable Realtime on notifications tables
-- ============================================================================

-- 1. Convert any existing 'karyawan' profiles to 'user'
update public.profiles
set role = 'user',
    division = '',
    work_email = null
where role = 'karyawan';

-- 2. Restrict public.profiles.role CHECK constraint strictly to ('admin', 'user')
do $$
declare
  v_con text;
begin
  for v_con in
    select conname
    from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%role%'
  loop
    execute format('alter table public.profiles drop constraint if exists %I', v_con);
  end loop;
end $$;

alter table public.profiles
  add constraint profiles_role_check check (role in ('admin', 'user'));

-- 3. Simplify role derivation helper & signup trigger (ONLY admin or user)
create or replace function private.derive_role_from_email(user_email text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when lower(coalesce(user_email, '')) like '%@admin.wuling.id'
      or lower(coalesce(user_email, '')) like '%@admin.com'
      or lower(coalesce(user_email, '')) like '%@admin.id' then 'admin'
    else 'user'
  end;
$$;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  derived_role text;
  derived_name text;
  provider_name text;
begin
  derived_role := private.derive_role_from_email(new.email);
  provider_name := coalesce(nullif(new.raw_app_meta_data ->> 'provider', ''), 'email');
  derived_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, 'user'), '@', 1)
  );

  insert into public.profiles (id, full_name, email, role, division, work_email, auth_provider)
  values (
    new.id,
    derived_name,
    new.email,
    derived_role,
    '',
    null,
    provider_name
  )
  on conflict (id) do update
    set full_name = coalesce(nullif(public.profiles.full_name, ''), excluded.full_name),
        email = excluded.email,
        auth_provider = excluded.auth_provider;

  return new;
end;
$$;

-- 4. Drop obsolete tables FIRST (with CASCADE), then obsolete RPCs & helpers
drop table if exists public.role_tokens cascade;
drop table if exists public.employees cascade;
drop table if exists private.admin_secrets cascade;

drop function if exists public.redeem_role_token(text) cascade;
drop function if exists public.admin_switch_user_role(uuid, text, text, text) cascade;
drop function if exists public.admin_bulk_switch_users(uuid[], text) cascade;
drop function if exists public.verify_admin_vault_code(text) cascade;
drop function if exists public.update_admin_vault_code(text, text) cascade;

drop function if exists private.next_sequential_work_email(text, text, uuid) cascade;
drop function if exists private.role_for_division(text) cascade;
drop function if exists private.domain_for_division(text) cascade;
drop function if exists private.derive_division_from_email(text) cascade;
drop function if exists private.is_karyawan() cascade;

-- 5. Enable Supabase Realtime for live Admin <-> User notifications
do $$
begin
  alter publication supabase_realtime add table public.item_requests;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.bookings;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;

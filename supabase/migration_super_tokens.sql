-- ============================================================================
-- Migration: Super Tokens per Division, Bulk Switch & Admin Vault Code (2026)
-- Run in Supabase SQL Editor on project ejgultoreunmgqwgkits
-- ============================================================================

create schema if not exists private;

-- 1. Private table for Admin Token Vault passcode (default '2026')
create table if not exists private.admin_secrets (
  secret_key text primary key,
  secret_value text not null,
  updated_at timestamptz not null default now()
);

insert into private.admin_secrets (secret_key, secret_value)
values ('token_vault_code', '2026')
on conflict (secret_key) do nothing;

-- 2. Extend role_tokens for Super Tokens (multi-use per division)
alter table public.role_tokens
  add column if not exists is_super_token boolean not null default false,
  add column if not exists max_uses integer,
  add column if not exists usage_count integer not null default 0;

alter table public.role_tokens
  alter column assigned_email drop not null;

-- 3. Helper to map division -> email domain & role
create or replace function private.domain_for_division(p_division text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_division
    when 'Marketing' then 'marketing.id'
    when 'HR' then 'hr.id'
    when 'Manager' then 'manager.id'
    when 'Resepsionis' then 'resepsionis.id'
    when 'Admin' then 'admin.wuling.id'
    else 'karyawan.id'
  end;
$$;

create or replace function private.role_for_division(p_division text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_division = 'Admin' then 'admin'
    when p_division = 'Customer' then 'user'
    else 'karyawan'
  end;
$$;

-- Helper to generate sequential internal email (e.g. dzaky@hr.id -> dzaky2@hr.id)
create or replace function private.next_sequential_work_email(
  p_full_name text,
  p_division text,
  p_exclude_user_id uuid default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_domain text := private.domain_for_division(p_division);
  v_slug text;
  v_candidate text;
  v_seq integer := 1;
  v_exists boolean;
begin
  v_slug := regexp_replace(
    lower(split_part(trim(coalesce(p_full_name, '')), ' ', 1)),
    '[^a-z0-9]',
    '',
    'g'
  );
  if v_slug = '' then
    v_slug := 'karyawan';
  end if;

  loop
    if v_seq = 1 then
      v_candidate := v_slug || '@' || v_domain;
    else
      v_candidate := v_slug || v_seq::text || '@' || v_domain;
    end if;

    select exists (
      select 1 from public.profiles
      where lower(coalesce(work_email, '')) = v_candidate
        and (p_exclude_user_id is null or id <> p_exclude_user_id)
      union all
      select 1 from public.employees
      where lower(coalesce(work_email, '')) = v_candidate
        and (p_exclude_user_id is null or user_id is distinct from p_exclude_user_id)
      union all
      select 1 from public.role_tokens
      where lower(coalesce(assigned_email, '')) = v_candidate
        and status <> 'revoked'
    ) into v_exists;

    exit when not v_exists;
    v_seq := v_seq + 1;
  end loop;

  return v_candidate;
end;
$$;

-- 4. RPC: Verify & Update Admin Vault Passcode (default '2026')
create or replace function public.verify_admin_vault_code(p_code text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_stored text;
begin
  if not private.is_admin() then
    raise exception 'Hanya Admin yang dapat membuka brankas token.';
  end if;

  select secret_value into v_stored
  from private.admin_secrets
  where secret_key = 'token_vault_code';

  return trim(coalesce(p_code, '')) = coalesce(v_stored, '2026');
end;
$$;

revoke all on function public.verify_admin_vault_code(text) from public;
grant execute on function public.verify_admin_vault_code(text) to authenticated;

create or replace function public.update_admin_vault_code(p_old_code text, p_new_code text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_stored text;
begin
  if not private.is_admin() then
    raise exception 'Hanya Admin yang dapat mengubah kode akses.';
  end if;

  if length(trim(coalesce(p_new_code, ''))) < 4 then
    raise exception 'Kode akses baru minimal 4 karakter.';
  end if;

  select secret_value into v_stored
  from private.admin_secrets
  where secret_key = 'token_vault_code';

  if trim(coalesce(p_old_code, '')) <> coalesce(v_stored, '2026') then
    raise exception 'Kode akses lama tidak sesuai.';
  end if;

  insert into private.admin_secrets (secret_key, secret_value, updated_at)
  values ('token_vault_code', trim(p_new_code), now())
  on conflict (secret_key) do update
    set secret_value = excluded.secret_value,
        updated_at = now();

  return true;
end;
$$;

revoke all on function public.update_admin_vault_code(text, text) from public;
grant execute on function public.update_admin_vault_code(text, text) to authenticated;

-- 5. Update redeem_role_token to support both single-use tokens and Super Tokens
create or replace function public.redeem_role_token(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_jwt_email text := lower(coalesce((select auth.jwt() ->> 'email'), ''));
  v_token public.role_tokens%rowtype;
  v_profile public.profiles%rowtype;
  v_assigned_name text;
  v_assigned_email text;
  v_existing_emp_id bigint;
  v_nip text;
begin
  if v_uid is null then
    raise exception 'Anda harus login terlebih dahulu.';
  end if;

  select *
    into v_token
  from public.role_tokens
  where upper(token_code) = upper(trim(coalesce(p_token, '')))
  for update;

  if not found then
    raise exception 'Kode tidak ditemukan atau tidak valid.';
  end if;

  if v_token.status = 'revoked' then
    raise exception 'Kode ini sudah dinonaktifkan oleh Admin.';
  end if;

  select * into v_profile from public.profiles where id = v_uid;

  if v_token.is_super_token then
    if v_token.status <> 'active' then
      raise exception 'Super token ini tidak aktif.';
    end if;

    if v_token.max_uses is not null and v_token.usage_count >= v_token.max_uses then
      raise exception 'Super token ini telah mencapai batas pemakaian.';
    end if;

    if nullif(trim(coalesce(v_token.bound_google_email, '')), '') is not null
       and lower(trim(v_token.bound_google_email)) <> v_jwt_email then
      raise exception 'Kode ini khusus untuk akun tertentu.';
    end if;

    v_assigned_name := coalesce(
      nullif(trim(v_profile.full_name), ''),
      split_part(v_jwt_email, '@', 1),
      'Karyawan'
    );

    if v_profile.id is not null
       and v_profile.division = v_token.division
       and nullif(trim(coalesce(v_profile.work_email, '')), '') is not null then
      v_assigned_email := v_profile.work_email;
    else
      v_assigned_email := private.next_sequential_work_email(v_assigned_name, v_token.division, v_uid);
    end if;

    update public.role_tokens
    set usage_count = usage_count + 1,
        claimed_by = v_uid,
        claimed_email = v_jwt_email,
        claimed_at = now()
    where id = v_token.id;
  else
    if v_token.status = 'claimed' and v_token.claimed_by is distinct from v_uid then
      raise exception 'Kode ini sudah digunakan oleh akun lain.';
    end if;

    if nullif(trim(coalesce(v_token.bound_google_email, '')), '') is not null
       and lower(trim(v_token.bound_google_email)) <> v_jwt_email then
      raise exception 'Kode ini khusus untuk akun tertentu.';
    end if;

    v_assigned_name := coalesce(
      nullif(trim(v_token.employee_name), ''),
      nullif(trim(v_profile.full_name), ''),
      split_part(v_jwt_email, '@', 1)
    );
    v_assigned_email := coalesce(
      v_token.assigned_email,
      private.next_sequential_work_email(v_assigned_name, v_token.division, v_uid)
    );

    update public.role_tokens
    set status = 'claimed',
        usage_count = greatest(usage_count, 0) + 1,
        claimed_by = v_uid,
        claimed_email = v_jwt_email,
        claimed_at = coalesce(claimed_at, now())
    where id = v_token.id;
  end if;

  insert into public.profiles (id, full_name, email, role, division, work_email, auth_provider)
  values (
    v_uid,
    v_assigned_name,
    v_jwt_email,
    v_token.target_role,
    v_token.division,
    v_assigned_email,
    'google'
  )
  on conflict (id) do update
    set role = v_token.target_role,
        division = v_token.division,
        work_email = v_assigned_email,
        full_name = coalesce(nullif(public.profiles.full_name, ''), v_assigned_name);

  if v_token.target_role = 'karyawan' then
    select id into v_existing_emp_id
    from public.employees
    where user_id = v_uid
       or lower(coalesce(work_email, '')) = lower(v_assigned_email)
       or lower(coalesce(email, '')) = v_jwt_email
    limit 1;

    if v_existing_emp_id is not null then
      update public.employees
      set user_id = v_uid,
          department = v_token.division,
          work_email = v_assigned_email,
          google_email = v_jwt_email,
          email = coalesce(nullif(email, ''), v_jwt_email)
      where id = v_existing_emp_id;
    else
      v_nip := 'WLG-' || upper(left(regexp_replace(v_token.division, '[^a-zA-Z]', '', 'g'), 3))
               || '-' || lpad((coalesce(v_token.sequence_no, 1) + coalesce(v_token.usage_count, 0))::text, 3, '0');
      insert into public.employees (
        user_id, nip, name, email, google_email, work_email,
        role, department, status, performance_score, target_achieved, target_goal
      ) values (
        v_uid,
        v_nip,
        v_assigned_name,
        v_jwt_email,
        v_jwt_email,
        v_assigned_email,
        v_token.division,
        v_token.division,
        'Aktif',
        0,
        0,
        10
      );
    end if;
  end if;

  return jsonb_build_object(
    'role', v_token.target_role,
    'division', v_token.division,
    'work_email', v_assigned_email,
    'employee_name', v_assigned_name,
    'is_super_token', v_token.is_super_token
  );
end;
$$;

revoke all on function public.redeem_role_token(text) from public;
grant execute on function public.redeem_role_token(text) to authenticated;

-- 6. RPC: Bulk Switch multiple logged-in users to a division at once
create or replace function public.admin_bulk_switch_users(
  p_user_ids uuid[],
  p_division text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_profile public.profiles%rowtype;
  v_target_role text;
  v_work_email text;
  v_existing_emp_id bigint;
  v_nip text;
  v_updated jsonb := '[]'::jsonb;
begin
  if not private.is_admin() then
    raise exception 'Hanya Admin yang diizinkan melakukan Bulk Switch akun.';
  end if;

  if p_user_ids is null or array_length(p_user_ids, 1) is null then
    raise exception 'Pilih minimal 1 akun pengguna.';
  end if;

  if p_division not in ('Marketing', 'HR', 'Manager', 'Resepsionis', 'Karyawan', 'Admin', 'Customer') then
    raise exception 'Divisi target tidak valid.';
  end if;

  v_target_role := private.role_for_division(p_division);

  foreach v_uid in array p_user_ids loop
    select * into v_profile from public.profiles where id = v_uid;
    if not found then
      continue;
    end if;

    if v_target_role = 'user' then
      v_work_email := null;
      update public.profiles
      set role = 'user',
          division = '',
          work_email = null
      where id = v_uid;
    else
      v_work_email := private.next_sequential_work_email(
        coalesce(nullif(v_profile.full_name, ''), split_part(coalesce(v_profile.email, 'staf'), '@', 1)),
        p_division,
        v_uid
      );

      update public.profiles
      set role = v_target_role,
          division = p_division,
          work_email = v_work_email
      where id = v_uid;

      if v_target_role = 'karyawan' then
        select id into v_existing_emp_id
        from public.employees
        where user_id = v_uid
           or lower(coalesce(email, '')) = lower(coalesce(v_profile.email, ''))
        limit 1;

        if v_existing_emp_id is not null then
          update public.employees
          set user_id = v_uid,
              department = p_division,
              work_email = v_work_email,
              google_email = v_profile.email,
              email = coalesce(nullif(email, ''), v_profile.email)
          where id = v_existing_emp_id;
        else
          v_nip := 'WLG-' || upper(left(regexp_replace(p_division, '[^a-zA-Z]', '', 'g'), 3))
                   || '-' || lpad(((floor(random() * 900) + 100)::int)::text, 3, '0');
          insert into public.employees (
            user_id, nip, name, email, google_email, work_email,
            role, department, status, performance_score, target_achieved, target_goal
          ) values (
            v_uid,
            v_nip,
            coalesce(nullif(v_profile.full_name, ''), split_part(coalesce(v_profile.email, 'staf'), '@', 1)),
            v_profile.email,
            v_profile.email,
            v_work_email,
            p_division,
            p_division,
            'Aktif',
            0,
            0,
            10
          );
        end if;
      end if;
    end if;

    v_updated := v_updated || jsonb_build_object(
      'id', v_uid,
      'email', v_profile.email,
      'role', v_target_role,
      'division', case when v_target_role = 'user' then '' else p_division end,
      'work_email', v_work_email
    );
  end loop;

  return jsonb_build_object(
    'count', jsonb_array_length(v_updated),
    'updated', v_updated
  );
end;
$$;

revoke all on function public.admin_bulk_switch_users(uuid[], text) from public;
grant execute on function public.admin_bulk_switch_users(uuid[], text) to authenticated;

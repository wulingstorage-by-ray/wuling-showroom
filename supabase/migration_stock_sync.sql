-- ============================================================================
-- Migration: Synced Stock & Purchase Flow (mirroring GUDANG-WULING logic)
-- Run in Supabase SQL Editor on project ejgultoreunmgqwgkits
-- ============================================================================

-- 1. Extend item_requests with item_id, pricing, payment_method, processed_at
alter table public.item_requests
  add column if not exists item_id bigint,
  add column if not exists unit_price bigint not null default 0 check (unit_price >= 0),
  add column if not exists total_price bigint not null default 0 check (total_price >= 0),
  add column if not exists payment_method text not null default 'Cash',
  add column if not exists processed_at timestamptz;

-- 2. Extend stock_transactions with actor_id and reference_request_id
alter table public.stock_transactions
  add column if not exists actor_id uuid references auth.users(id) on delete set null,
  add column if not exists reference_request_id bigint references public.item_requests(id) on delete set null;

-- 3. RPC: Customer submits purchase/order request with server-side stock & price check
create or replace function public.submit_item_request(
  p_item_type text,
  p_item_id bigint,
  p_quantity integer,
  p_payment_method text default 'Cash',
  p_customer_note text default '',
  p_customer_name text default ''
)
returns public.item_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_email text := lower(coalesce((select auth.jwt() ->> 'email'), ''));
  v_name text;
  v_item_name text;
  v_item_code text;
  v_unit_price bigint;
  v_stock integer;
  v_payment text;
  v_result public.item_requests%rowtype;
begin
  if v_uid is null then
    raise exception 'Anda harus login terlebih dahulu untuk mengajukan pembelian.';
  end if;

  if p_item_type not in ('Mobil', 'Sparepart') then
    raise exception 'Jenis barang tidak valid.';
  end if;

  if p_quantity is null or p_quantity < 1 then
    raise exception 'Jumlah minimal pengajuan adalah 1.';
  end if;

  v_payment := case
    when p_payment_method in ('Cash', 'Kredit / Leasing') then p_payment_method
    else 'Cash'
  end;

  select coalesce(nullif(trim(full_name), ''), nullif(trim(p_customer_name), ''), split_part(v_email, '@', 1))
    into v_name
  from public.profiles
  where id = v_uid;

  v_name := coalesce(nullif(trim(v_name), ''), nullif(trim(p_customer_name), ''), 'Customer Wuling');

  if p_item_type = 'Mobil' then
    select name, ('MBL-' || id::text), price, stock
      into v_item_name, v_item_code, v_unit_price, v_stock
    from public.cars
    where id = p_item_id
    for update;
  else
    select name, code, price, stock
      into v_item_name, v_item_code, v_unit_price, v_stock
    from public.spareparts
    where id = p_item_id
    for update;
  end if;

  if not found then
    raise exception 'Barang tidak ditemukan di database gudang.';
  end if;

  if v_stock < p_quantity then
    raise exception 'Jumlah permintaan melebihi stok tersedia. Stok saat ini: %.', v_stock;
  end if;

  insert into public.item_requests (
    customer_name,
    customer_email,
    item_type,
    item_id,
    item_code,
    item_name,
    quantity,
    unit_price,
    total_price,
    payment_method,
    customer_note,
    status,
    admin_reply,
    admin_read,
    customer_read
  ) values (
    v_name,
    v_email,
    p_item_type,
    p_item_id,
    v_item_code,
    v_item_name,
    p_quantity,
    v_unit_price,
    v_unit_price * p_quantity,
    v_payment,
    coalesce(p_customer_note, ''),
    'Pending',
    '',
    false,
    true
  )
  returning * into v_result;

  return v_result;
end;
$$;

revoke all on function public.submit_item_request(text, bigint, integer, text, text, text) from public;
grant execute on function public.submit_item_request(text, bigint, integer, text, text, text) to authenticated;

-- 4. RPC: Admin approves/rejects request atomically (locks request + stock, records stock_transactions)
create or replace function public.process_item_request(
  p_request_id bigint,
  p_decision text,
  p_admin_reply text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_req public.item_requests%rowtype;
  v_car public.cars%rowtype;
  v_part public.spareparts%rowtype;
  v_new_stock integer := null;
  v_trx public.stock_transactions%rowtype;
  v_has_trx boolean := false;
begin
  if not private.is_admin() then
    raise exception 'Hanya Admin yang diizinkan memproses permintaan barang.';
  end if;

  if p_decision not in ('Disetujui', 'Ditolak') then
    raise exception 'Status keputusan harus Disetujui atau Ditolak.';
  end if;

  select * into v_req
  from public.item_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Data permintaan tidak ditemukan.';
  end if;

  if v_req.status <> 'Pending' then
    raise exception 'Permintaan ini sudah pernah diproses sebelumnya.';
  end if;

  if p_decision = 'Disetujui' then
    if v_req.item_type = 'Mobil' then
      select * into v_car
      from public.cars
      where (v_req.item_id is not null and id = v_req.item_id)
         or name = v_req.item_name
      order by id asc
      limit 1
      for update;

      if not found then
        raise exception 'Unit mobil (%) tidak ditemukan di stok gudang.', v_req.item_name;
      end if;

      if v_car.stock < v_req.quantity then
        raise exception 'Stok mobil tidak mencukupi. Stok tersedia: % unit.', v_car.stock;
      end if;

      v_new_stock := v_car.stock - v_req.quantity;
      update public.cars set stock = v_new_stock where id = v_car.id;

      insert into public.stock_transactions (
        item_type, item_code, item_name, transaction_type, quantity, note, actor_id, reference_request_id
      ) values (
        'Mobil',
        coalesce(nullif(v_req.item_code, '-'), 'MBL-' || v_car.id::text),
        v_car.name,
        'Keluar',
        v_req.quantity,
        'Order #' || v_req.id || ' disetujui untuk ' || v_req.customer_name || ' (' || coalesce(v_req.payment_method, 'Cash') || ')',
        v_uid,
        v_req.id
      ) returning * into v_trx;
      v_has_trx := true;
    else
      select * into v_part
      from public.spareparts
      where (v_req.item_id is not null and id = v_req.item_id)
         or (v_req.item_code is not null and v_req.item_code <> '-' and code = v_req.item_code)
         or name = v_req.item_name
      order by id asc
      limit 1
      for update;

      if not found then
        raise exception 'Sparepart (%) tidak ditemukan di stok gudang.', v_req.item_name;
      end if;

      if v_part.stock < v_req.quantity then
        raise exception 'Stok sparepart tidak mencukupi. Stok tersedia: % pcs.', v_part.stock;
      end if;

      v_new_stock := v_part.stock - v_req.quantity;
      update public.spareparts set stock = v_new_stock where id = v_part.id;

      insert into public.stock_transactions (
        item_type, item_code, item_name, transaction_type, quantity, note, actor_id, reference_request_id
      ) values (
        'Sparepart',
        v_part.code,
        v_part.name,
        'Keluar',
        v_req.quantity,
        'Order #' || v_req.id || ' disetujui untuk ' || v_req.customer_name,
        v_uid,
        v_req.id
      ) returning * into v_trx;
      v_has_trx := true;
    end if;
  end if;

  update public.item_requests
  set status = p_decision,
      admin_reply = coalesce(nullif(trim(p_admin_reply), ''), case when p_decision = 'Disetujui' then 'Permintaan disetujui oleh Admin.' else 'Permintaan ditolak oleh Admin.' end),
      admin_read = true,
      customer_read = false,
      processed_at = now()
  where id = v_req.id
  returning * into v_req;

  return jsonb_build_object(
    'request', to_jsonb(v_req),
    'new_stock', v_new_stock,
    'transaction', case when v_has_trx then to_jsonb(v_trx) else null end
  );
end;
$$;

revoke all on function public.process_item_request(bigint, text, text) from public;
grant execute on function public.process_item_request(bigint, text, text) to authenticated;

-- 5. RPC: Admin adjusts inventory stock atomically (Barang Masuk / Barang Keluar)
create or replace function public.adjust_inventory_stock(
  p_item_type text,
  p_item_id bigint,
  p_delta integer,
  p_note text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_car public.cars%rowtype;
  v_part public.spareparts%rowtype;
  v_new_stock integer;
  v_trx public.stock_transactions%rowtype;
  v_trx_type text;
begin
  if not private.is_admin() then
    raise exception 'Hanya Admin yang diizinkan mengubah stok gudang.';
  end if;

  if p_item_type not in ('Mobil', 'Sparepart') then
    raise exception 'Jenis barang tidak valid.';
  end if;

  if p_delta is null or p_delta = 0 then
    raise exception 'Perubahan jumlah stok tidak boleh nol.';
  end if;

  v_trx_type := case when p_delta > 0 then 'Masuk' else 'Keluar' end;

  if p_item_type = 'Mobil' then
    select * into v_car from public.cars where id = p_item_id for update;
    if not found then
      raise exception 'Unit mobil tidak ditemukan.';
    end if;

    v_new_stock := v_car.stock + p_delta;
    if v_new_stock < 0 then
      raise exception 'Stok mobil tidak mencukupi untuk dikurangi. Stok tersedia: % unit.', v_car.stock;
    end if;

    update public.cars set stock = v_new_stock where id = v_car.id;

    insert into public.stock_transactions (
      item_type, item_code, item_name, transaction_type, quantity, note, actor_id
    ) values (
      'Mobil',
      'MBL-' || v_car.id::text,
      v_car.name,
      v_trx_type,
      abs(p_delta),
      coalesce(nullif(trim(p_note), ''), case when p_delta > 0 then 'Barang masuk gudang mobil' else 'Barang keluar gudang mobil' end),
      v_uid
    ) returning * into v_trx;
  else
    select * into v_part from public.spareparts where id = p_item_id for update;
    if not found then
      raise exception 'Item sparepart tidak ditemukan.';
    end if;

    v_new_stock := v_part.stock + p_delta;
    if v_new_stock < 0 then
      raise exception 'Stok sparepart tidak mencukupi untuk dikurangi. Stok tersedia: % pcs.', v_part.stock;
    end if;

    update public.spareparts set stock = v_new_stock where id = v_part.id;

    insert into public.stock_transactions (
      item_type, item_code, item_name, transaction_type, quantity, note, actor_id
    ) values (
      'Sparepart',
      v_part.code,
      v_part.name,
      v_trx_type,
      abs(p_delta),
      coalesce(nullif(trim(p_note), ''), case when p_delta > 0 then 'Barang masuk gudang sparepart' else 'Barang keluar gudang sparepart' end),
      v_uid
    ) returning * into v_trx;
  end if;

  return jsonb_build_object(
    'item_id', p_item_id,
    'item_type', p_item_type,
    'new_stock', v_new_stock,
    'transaction', to_jsonb(v_trx)
  );
end;
$$;

revoke all on function public.adjust_inventory_stock(text, bigint, integer, text) from public;
grant execute on function public.adjust_inventory_stock(text, bigint, integer, text) to authenticated;

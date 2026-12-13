-- Sales Order foundation. Shared ERP entities (parties, locations, SKUs,
-- price lists, and inventory) are owned by other modules and are linked by ID
-- until their canonical schemas are available.

create table if not exists public.sales_order (
  sales_order_id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  fy varchar(7) not null,
  so_number varchar(40) not null,
  order_date date not null,
  expected_delivery_date date not null,
  customer_id uuid not null,
  branch_location_id uuid not null,
  price_list_id uuid,
  order_status text not null default 'DRAFT'
    check (order_status in ('DRAFT', 'CONFIRMED', 'PARTIALLY_FULFILLED', 'FULFILLED', 'INVOICED', 'CANCELLED', 'CLOSED')),
  fulfillment_status text not null default 'UNFULFILLED'
    check (fulfillment_status in ('UNFULFILLED', 'PICKING', 'PACKED', 'DISPATCHED', 'DELIVERED')),
  subtotal numeric(18,4) not null default 0 check (subtotal >= 0),
  total_tax numeric(18,4) not null default 0 check (total_tax >= 0),
  grand_total numeric(18,4) not null default 0 check (grand_total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, fy, so_number),
  unique (tenant_id, sales_order_id),
  check (expected_delivery_date >= order_date)
);

create index if not exists sales_order_tenant_order_date_idx
  on public.sales_order (tenant_id, order_date desc);
create index if not exists sales_order_tenant_delivery_date_idx
  on public.sales_order (tenant_id, expected_delivery_date);
create index if not exists sales_order_tenant_customer_idx
  on public.sales_order (tenant_id, customer_id);
create index if not exists sales_order_tenant_status_idx
  on public.sales_order (tenant_id, order_status);

create table if not exists public.sales_document_sequences (
  tenant_id uuid not null,
  fy varchar(7) not null,
  document_type text not null,
  next_number bigint not null check (next_number > 0),
  primary key (tenant_id, fy, document_type)
);

create table if not exists public.sales_order_line (
  line_id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  sales_order_id uuid not null,
  sku_id uuid not null,
  ordered_qty numeric(18,4) not null check (ordered_qty > 0),
  fulfilled_qty numeric(18,4) not null default 0 check (fulfilled_qty >= 0 and fulfilled_qty <= ordered_qty),
  invoiced_qty numeric(18,4) not null default 0 check (invoiced_qty >= 0 and invoiced_qty <= ordered_qty),
  unit_price numeric(18,4) not null check (unit_price >= 0),
  discount_amount numeric(18,4) not null default 0 check (discount_amount >= 0),
  tax_rate numeric(9,4) not null default 0 check (tax_rate >= 0),
  taxable_amount numeric(18,4) generated always as
    (round(ordered_qty * unit_price - discount_amount, 4)) stored,
  tax_amount numeric(18,4) generated always as
    (round((ordered_qty * unit_price - discount_amount) * tax_rate / 100, 4)) stored,
  line_total numeric(18,4) generated always as
    (round(ordered_qty * unit_price - discount_amount, 4)
      + round((ordered_qty * unit_price - discount_amount) * tax_rate / 100, 4)) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (discount_amount <= ordered_qty * unit_price),
  foreign key (tenant_id, sales_order_id)
    references public.sales_order(tenant_id, sales_order_id) on delete cascade
);

create index if not exists sales_order_line_parent_idx
  on public.sales_order_line (tenant_id, sales_order_id);

create or replace function public.assign_sales_order_number()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  fy_start integer;
  sequence_number bigint;
begin
  fy_start := extract(year from new.order_date)::integer
    - case when extract(month from new.order_date)::integer < 4 then 1 else 0 end;
  new.fy := fy_start::text || '-' || right((fy_start + 1)::text, 2);

  insert into public.sales_document_sequences (tenant_id, fy, document_type, next_number)
  values (new.tenant_id, new.fy, 'SALES_ORDER', 1)
  on conflict (tenant_id, fy, document_type)
  do update set next_number = public.sales_document_sequences.next_number + 1
  returning next_number into sequence_number;

  new.so_number := 'SO-' || fy_start::text || '-' || lpad(sequence_number::text, 5, '0');
  return new;
end;
$$;

create trigger sales_order_assign_number
before insert on public.sales_order
for each row execute function public.assign_sales_order_number();

create or replace function public.refresh_sales_order_totals()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_order_id uuid;
begin
  if tg_op = 'DELETE' then
    target_order_id := old.sales_order_id;
  else
    target_order_id := new.sales_order_id;
  end if;
  update public.sales_order so
  set subtotal = totals.subtotal,
      total_tax = totals.total_tax,
      grand_total = totals.grand_total,
      updated_at = now()
  from (
    select coalesce(sum(l.taxable_amount), 0)::numeric(18,4) as subtotal,
           coalesce(sum(l.tax_amount), 0)::numeric(18,4) as total_tax,
           coalesce(sum(l.line_total), 0)::numeric(18,4) as grand_total
    from public.sales_order_line l
    where l.sales_order_id = target_order_id
  ) totals
  where so.sales_order_id = target_order_id;
  return null;
end;
$$;

create trigger sales_order_line_refresh_totals
after insert or update or delete on public.sales_order_line
for each row execute function public.refresh_sales_order_totals();

alter table public.sales_order enable row level security;
alter table public.sales_order_line enable row level security;

create policy sales_order_tenant_read on public.sales_order
  for select to authenticated
  using (tenant_id::text = (auth.jwt() -> 'app_metadata' ->> 'tenant_id'));

create policy sales_order_draft_insert on public.sales_order
  for insert to authenticated
  with check (
    tenant_id::text = (auth.jwt() -> 'app_metadata' ->> 'tenant_id')
    and order_status = 'DRAFT'
  );

create policy sales_order_draft_update on public.sales_order
  for update to authenticated
  using (
    tenant_id::text = (auth.jwt() -> 'app_metadata' ->> 'tenant_id')
    and order_status = 'DRAFT'
  )
  with check (
    tenant_id::text = (auth.jwt() -> 'app_metadata' ->> 'tenant_id')
    and order_status = 'DRAFT'
  );

create policy sales_order_draft_delete on public.sales_order
  for delete to authenticated
  using (
    tenant_id::text = (auth.jwt() -> 'app_metadata' ->> 'tenant_id')
    and order_status = 'DRAFT'
  );

create policy sales_order_line_tenant_access on public.sales_order_line
  for select to authenticated
  using (
    tenant_id::text = (auth.jwt() -> 'app_metadata' ->> 'tenant_id')
    and exists (
      select 1 from public.sales_order so
      where so.sales_order_id = sales_order_line.sales_order_id
        and so.tenant_id = sales_order_line.tenant_id
    )
  );

create policy sales_order_line_draft_insert on public.sales_order_line
  for insert to authenticated
  with check (
    tenant_id::text = (auth.jwt() -> 'app_metadata' ->> 'tenant_id')
    and exists (
      select 1 from public.sales_order so
      where so.sales_order_id = sales_order_line.sales_order_id
        and so.tenant_id = sales_order_line.tenant_id
        and so.order_status = 'DRAFT'
    )
  );

create policy sales_order_line_draft_update on public.sales_order_line
  for update to authenticated
  using (
    tenant_id::text = (auth.jwt() -> 'app_metadata' ->> 'tenant_id')
    and exists (
      select 1 from public.sales_order so
      where so.sales_order_id = sales_order_line.sales_order_id
        and so.tenant_id = sales_order_line.tenant_id
        and so.order_status = 'DRAFT'
    )
  )
  with check (
    tenant_id::text = (auth.jwt() -> 'app_metadata' ->> 'tenant_id')
    and exists (
      select 1 from public.sales_order so
      where so.sales_order_id = sales_order_line.sales_order_id
        and so.tenant_id = sales_order_line.tenant_id
        and so.order_status = 'DRAFT'
    )
  );

create policy sales_order_line_draft_delete on public.sales_order_line
  for delete to authenticated
  using (
    tenant_id::text = (auth.jwt() -> 'app_metadata' ->> 'tenant_id')
    and exists (
      select 1 from public.sales_order so
      where so.sales_order_id = sales_order_line.sales_order_id
        and so.tenant_id = sales_order_line.tenant_id
        and so.order_status = 'DRAFT'
    )
  );

grant select on public.sales_order to authenticated;
grant select on public.sales_order_line to authenticated;

create or replace function public.create_sales_order(
  p_customer_id uuid,
  p_branch_location_id uuid,
  p_order_date date,
  p_expected_delivery_date date,
  p_price_list_id uuid,
  p_lines jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_tenant uuid;
  created_order_id uuid;
  order_line record;
begin
  begin
    current_tenant := nullif(auth.jwt() -> 'app_metadata' ->> 'tenant_id', '')::uuid;
  exception when invalid_text_representation then
    current_tenant := null;
  end;
  if current_tenant is null then
    raise exception using errcode = '42501', message = 'A tenant-scoped authenticated session is required';
  end if;
  if p_order_date is null or p_expected_delivery_date is null or p_expected_delivery_date < p_order_date then
    raise exception using errcode = '22023', message = 'A valid order and expected delivery date are required';
  end if;
  if p_lines is null or jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) = 0 or jsonb_array_length(p_lines) > 200 then
    raise exception using errcode = '22023', message = 'An order must contain between 1 and 200 lines';
  end if;

  insert into public.sales_order (
    tenant_id, fy, so_number, order_date, expected_delivery_date,
    customer_id, branch_location_id, price_list_id
  ) values (
    current_tenant, '', '', p_order_date, p_expected_delivery_date,
    p_customer_id, p_branch_location_id, p_price_list_id
  ) returning sales_order_id into created_order_id;

  for order_line in
    select * from jsonb_to_recordset(p_lines) as x(
      sku_id uuid,
      ordered_qty numeric,
      unit_price numeric,
      discount_amount numeric,
      tax_rate numeric
    )
  loop
    if order_line.sku_id is null or order_line.ordered_qty is null or order_line.unit_price is null then
      raise exception using errcode = '22023', message = 'Each order line requires sku_id, ordered_qty, and unit_price';
    end if;
    insert into public.sales_order_line (
      tenant_id, sales_order_id, sku_id, ordered_qty, unit_price, discount_amount, tax_rate
    ) values (
      current_tenant,
      created_order_id,
      order_line.sku_id,
      order_line.ordered_qty,
      order_line.unit_price,
      coalesce(order_line.discount_amount, 0),
      coalesce(order_line.tax_rate, 0)
    );
  end loop;

  return created_order_id;
end;
$$;

revoke all on function public.create_sales_order(uuid, uuid, date, date, uuid, jsonb) from public;
grant execute on function public.create_sales_order(uuid, uuid, date, date, uuid, jsonb) to authenticated;

create or replace function public.get_sales_order_prefill(
  p_sales_order_id uuid,
  p_target text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_tenant uuid;
  result jsonb;
begin
  begin
    current_tenant := nullif(auth.jwt() -> 'app_metadata' ->> 'tenant_id', '')::uuid;
  exception when invalid_text_representation then
    current_tenant := null;
  end;
  if current_tenant is null then
    raise exception using errcode = '42501', message = 'A tenant-scoped authenticated session is required';
  end if;
  if p_target not in ('INVOICE', 'CHALLAN') then
    raise exception using errcode = '22023', message = 'target must be INVOICE or CHALLAN';
  end if;

  select jsonb_build_object(
    'order', to_jsonb(so),
    'lines', coalesce(
      jsonb_agg(
        to_jsonb(sol) || jsonb_build_object(
          'remaining_qty', case
            when p_target = 'INVOICE' then sol.ordered_qty - sol.invoiced_qty
            else sol.ordered_qty - sol.fulfilled_qty
          end
        )
      ) filter (where sol.line_id is not null),
      '[]'::jsonb
    )
  )
  into result
  from public.sales_order so
  left join public.sales_order_line sol
    on sol.sales_order_id = so.sales_order_id
   and sol.tenant_id = so.tenant_id
   and case
     when p_target = 'INVOICE' then sol.ordered_qty > sol.invoiced_qty
     else sol.ordered_qty > sol.fulfilled_qty
   end
  where so.sales_order_id = p_sales_order_id
    and so.tenant_id = current_tenant
    and so.order_status not in ('CANCELLED', 'CLOSED')
  group by so.sales_order_id;

  if result is null then
    raise exception using errcode = 'P0002', message = 'Sales order not found or not eligible';
  end if;
  return result;
end;
$$;

revoke all on function public.get_sales_order_prefill(uuid, text) from public;
grant execute on function public.get_sales_order_prefill(uuid, text) to authenticated;

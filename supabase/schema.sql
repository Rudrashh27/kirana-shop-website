-- Kirana Shop Website — Supabase Postgres Schema & Row Level Security
-- Run this in Supabase SQL Editor after creating your project.

create extension if not exists "pgcrypto";

-- 1. Staff table (maps Supabase Auth users to owner / staff roles)
create table if not exists public.staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  name text not null,
  role text not null check (role in ('owner', 'staff')) default 'staff',
  languages text default 'Hindi, English',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Products catalog
create table if not exists public.products (
  id text primary key,
  name text not null,
  name_hi text not null,
  brand text not null,
  size text not null,
  unit text not null,
  price integer not null check (price >= 0),
  mrp integer not null check (mrp >= price),
  category text not null,
  image_url text not null,
  back_image_url text,
  description text not null default '',
  description_hi text not null default '',
  shelf_life text default '6 months',
  default_location text default 'Atta & Rice rack',
  featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Shop Stock (inventory table — never call it pantry)
create table if not exists public.stock (
  product_id text primary key references public.products(id) on delete cascade,
  quantity integer not null default 0 check (quantity >= 0),
  unit text not null default 'packets',
  location text not null default 'Counter',
  low_stock_threshold integer not null default 3 check (low_stock_threshold >= 0),
  status text not null check (status in ('in_stock', 'low_stock', 'out_of_stock')) default 'in_stock',
  last_updated timestamptz not null default now(),
  updated_by text not null default 'Owner',
  source text not null check (source in ('photo', 'manual', 'voice', 'order', 'closing_check')) default 'manual',
  confidence text not null check (confidence in ('confirmed', 'guessed')) default 'confirmed'
);

-- 4. Shelf Checks (audit log for photo detection & closing checks)
create table if not exists public.shelf_checks (
  id uuid primary key default gen_random_uuid(),
  location text not null,
  check_type text not null check (check_type in ('shelf_check', 'closing_check')) default 'shelf_check',
  image_url text,
  detected_json jsonb not null default '[]'::jsonb,
  confirmed_json jsonb not null default '[]'::jsonb,
  created_by text not null,
  created_at timestamptz not null default now()
);

-- 5. Orders (guest checkout supported)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_name text not null,
  phone text not null,
  address text not null,
  pincode text not null,
  items_json jsonb not null,
  subtotal integer not null,
  delivery_fee integer not null default 0,
  discount integer not null default 0,
  total integer not null,
  payment_method text not null check (payment_method in ('UPI', 'Card', 'COD')),
  delivery_slot text not null,
  unavailable_pref text not null check (unavailable_pref in ('call_me', 'send_substitute')) default 'call_me',
  status text not null check (status in ('received', 'packing', 'out_for_delivery', 'delivered', 'cancelled')) default 'received',
  created_at timestamptz not null default now()
);

-- 6. Shop Settings (toggle "Show 'Only X left' to customers", etc.)
create table if not exists public.shop_settings (
  id integer primary key default 1 check (id = 1),
  show_only_x_left boolean not null default true,
  is_shop_open_override boolean,
  updated_at timestamptz not null default now()
);

insert into public.shop_settings (id, show_only_x_left)
values (1, true)
on conflict (id) do nothing;

-- 7. Shop Counter Callback & After-hours Messages
create table if not exists public.callbacks (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  message text not null,
  preferred_time text default 'As soon as shop opens',
  prompt_topic text,
  status text not null check (status in ('pending', 'called', 'resolved')) default 'pending',
  created_at timestamptz not null default now()
);

-- Helper functions for RLS role checks
create or replace function public.is_shop_staff()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.staff
    where user_id = auth.uid() and is_active = true
  );
$$;

create or replace function public.is_shop_owner()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.staff
    where user_id = auth.uid() and role = 'owner' and is_active = true
  );
$$;

-- Public-safe stock availability view (never leaks raw godown counts when disabled or above threshold)
create or replace view public.public_stock_status as
select
  s.product_id,
  s.status,
  case
    when ss.show_only_x_left and s.status = 'low_stock' and s.quantity > 0 then s.quantity
    else null
  end as low_stock_remaining
from public.stock s
cross join public.shop_settings ss;

grant select on public.public_stock_status to anon, authenticated;

-- Enable Row Level Security
alter table public.staff enable row level security;
alter table public.products enable row level security;
alter table public.stock enable row level security;
alter table public.shelf_checks enable row level security;
alter table public.orders enable row level security;
alter table public.shop_settings enable row level security;
alter table public.callbacks enable row level security;

-- Products policies: public read active products; only owner can insert/update/delete prices or items
create policy "Public can read active products"
  on public.products for select
  using (is_active = true or public.is_shop_staff());

create policy "Owner can insert products"
  on public.products for insert
  with check (public.is_shop_owner());

create policy "Owner can update products"
  on public.products for update
  using (public.is_shop_owner())
  with check (public.is_shop_owner());

create policy "Owner can delete products"
  on public.products for delete
  using (public.is_shop_owner());

-- Stock policies: staff can read/update full stock; public uses public_stock_status view
-- Note: allow anon select ONLY on status via view or RPC; direct stock table restricted to staff
create policy "Staff can read full stock"
  on public.stock for select
  using (public.is_shop_staff());

create policy "Staff can insert stock"
  on public.stock for insert
  with check (public.is_shop_staff());

create policy "Staff can update stock"
  on public.stock for update
  using (public.is_shop_staff())
  with check (public.is_shop_staff());

-- Shelf checks policies: staff can read and insert
create policy "Staff can read shelf checks"
  on public.shelf_checks for select
  using (public.is_shop_staff());

create policy "Staff can insert shelf checks"
  on public.shelf_checks for insert
  with check (public.is_shop_staff());

-- Orders policies: guests can place orders; staff can read and update all orders
create policy "Anyone can place an order"
  on public.orders for insert
  with check (true);

create policy "Staff can read all orders"
  on public.orders for select
  using (public.is_shop_staff());

create policy "Staff can update order status"
  on public.orders for update
  using (public.is_shop_staff())
  with check (public.is_shop_staff());

-- Safe guest order tracking RPC (requires matching order_number)
create or replace function public.track_order(p_order_number text)
returns table (
  order_number text,
  customer_name text,
  pincode text,
  items_json jsonb,
  subtotal integer,
  delivery_fee integer,
  discount integer,
  total integer,
  payment_method text,
  delivery_slot text,
  status text,
  created_at timestamptz
)
language sql
security definer
as $$
  select
    o.order_number,
    o.customer_name,
    o.pincode,
    o.items_json,
    o.subtotal,
    o.delivery_fee,
    o.discount,
    o.total,
    o.payment_method,
    o.delivery_slot,
    o.status,
    o.created_at
  from public.orders o
  where upper(o.order_number) = upper(p_order_number)
  limit 1;
$$;

grant execute on function public.track_order(text) to anon, authenticated;

-- Staff policies: staff can view roster, only owner can add/update/remove staff
create policy "Staff can view staff list"
  on public.staff for select
  using (public.is_shop_staff());

create policy "Owner can manage staff"
  on public.staff for all
  using (public.is_shop_owner())
  with check (public.is_shop_owner());

-- Shop settings policies
create policy "Public can read shop settings"
  on public.shop_settings for select
  using (true);

create policy "Owner can update shop settings"
  on public.shop_settings for update
  using (public.is_shop_owner())
  with check (public.is_shop_owner());

-- Callbacks policies: anyone can request callback; staff can read and resolve
create policy "Anyone can request callback"
  on public.callbacks for insert
  with check (true);

create policy "Staff can view and update callbacks"
  on public.callbacks for select
  using (public.is_shop_staff());

create policy "Staff can update callback status"
  on public.callbacks for update
  using (public.is_shop_staff())
  with check (public.is_shop_staff());

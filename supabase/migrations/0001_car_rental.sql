-- =============================================================================
-- Car rental booking & reservation — schema `car_rental`
--
-- Customers have no account. They book through SECURITY DEFINER RPCs and get
-- back a reference + secret access token; the token is what lets them open the
-- booking, pay and upload a proof. Admins are Supabase auth users listed in
-- car_rental.admins and work through RLS directly.
--
-- Double booking is impossible at the database level: an exclusion constraint
-- forbids two "holding" bookings of the same car with overlapping dates.
-- =============================================================================

create schema if not exists car_rental;
grant usage on schema car_rental to anon, authenticated, service_role;

-- ---------------------------------------------------------------- admins ----
create table car_rental.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  full_name  text,
  created_at timestamptz not null default now()
);

create or replace function car_rental.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from car_rental.admins where user_id = (select auth.uid()));
$$;

-- ----------------------------------------------------------- catalogue ------
create table car_rental.car_types (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  description text,
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now()
);

create table car_rental.cars (
  id           uuid primary key default gen_random_uuid(),
  car_type_id  uuid not null references car_rental.car_types (id),
  name         text not null,
  year         int,
  plate_no     text unique,
  seats        int  not null default 5 check (seats between 1 and 30),
  transmission text not null default 'automatic' check (transmission in ('automatic', 'manual')),
  fuel         text not null default 'gasoline' check (fuel in ('gasoline', 'diesel', 'hybrid', 'electric')),
  daily_rate   numeric(10, 2) not null check (daily_rate > 0),
  image_url    text,
  features     text[] not null default '{}',
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on car_rental.cars (car_type_id);

create table car_rental.destinations (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique,
  area       text not null default '',
  min_days   int  not null default 1 check (min_days between 1 and 60),
  sort_order int  not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------ payment settings ----
create table car_rental.payment_settings (
  id                  int primary key default 1 check (id = 1),
  business_name       text not null default 'Ozamiz Car Rental',
  contact_phone       text,
  downpayment_percent numeric(5, 2) not null default 50 check (downpayment_percent > 0 and downpayment_percent <= 100),
  hold_hours          int not null default 3 check (hold_hours between 1 and 72),
  gcash_enabled       boolean not null default true,
  gcash_name          text,
  gcash_number        text,
  gcash_qr_url        text,
  maya_enabled        boolean not null default true,
  maya_name           text,
  maya_number         text,
  maya_qr_url         text,
  instructions        text,
  updated_at          timestamptz not null default now()
);
insert into car_rental.payment_settings (id) values (1);

-- --------------------------------------------------------------- bookings ---
create type car_rental.booking_status as enum (
  'awaiting_payment',  -- created, car held until hold_expires_at
  'for_verification',  -- proof uploaded, admin to check
  'confirmed',
  'rejected',
  'cancelled',
  'expired',           -- hold lapsed without payment
  'completed'
);

create table car_rental.bookings (
  id                  uuid primary key default gen_random_uuid(),
  reference           text not null unique,
  access_token        uuid not null default gen_random_uuid(),
  car_id              uuid not null references car_rental.cars (id),
  destination_id      uuid references car_rental.destinations (id) on delete set null,
  destination_name    text not null,
  origin              text not null default 'Ozamiz City',
  start_date          date not null,
  end_date            date not null,
  pickup_time         time,
  days                int  not null check (days >= 1),
  daily_rate          numeric(10, 2) not null,
  total_amount        numeric(12, 2) not null,
  downpayment_percent numeric(5, 2) not null,
  downpayment_amount  numeric(12, 2) not null,
  customer_name       text not null,
  customer_phone      text not null,
  customer_email      text,
  notes               text,
  payment_method      text check (payment_method in ('gcash', 'maya')),
  payment_reference   text,
  proof_path          text,
  proof_uploaded_at   timestamptz,
  status              car_rental.booking_status not null default 'awaiting_payment',
  hold_expires_at     timestamptz,
  admin_notes         text,
  reviewed_by         uuid references auth.users (id) on delete set null,
  reviewed_at         timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  period              daterange generated always as (daterange(start_date, end_date, '[)')) stored,
  constraint bookings_dates_ck check (end_date > start_date),
  constraint bookings_no_overlap exclude using gist (car_id with =, period with &&)
    where (status in ('awaiting_payment', 'for_verification', 'confirmed'))
);
create index on car_rental.bookings (status, start_date);
create index on car_rental.bookings (created_at desc);

-- updated_at
create or replace function car_rental.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end; $$;

create trigger cars_touch before update on car_rental.cars
  for each row execute function car_rental.touch_updated_at();
create trigger bookings_touch before update on car_rental.bookings
  for each row execute function car_rental.touch_updated_at();
create trigger settings_touch before update on car_rental.payment_settings
  for each row execute function car_rental.touch_updated_at();

-- ------------------------------------------------------------------ RLS -----
alter table car_rental.admins           enable row level security;
alter table car_rental.car_types        enable row level security;
alter table car_rental.cars             enable row level security;
alter table car_rental.destinations     enable row level security;
alter table car_rental.payment_settings enable row level security;
alter table car_rental.bookings         enable row level security;

create policy admins_self_read on car_rental.admins for select to authenticated
  using (user_id = (select auth.uid()) or (select car_rental.is_admin()));

create policy car_types_read on car_rental.car_types for select to anon, authenticated using (true);
create policy car_types_admin on car_rental.car_types for all to authenticated
  using ((select car_rental.is_admin())) with check ((select car_rental.is_admin()));

create policy cars_read on car_rental.cars for select to anon, authenticated
  using (is_active or (select car_rental.is_admin()));
create policy cars_admin on car_rental.cars for all to authenticated
  using ((select car_rental.is_admin())) with check ((select car_rental.is_admin()));

create policy destinations_read on car_rental.destinations for select to anon, authenticated
  using (is_active or (select car_rental.is_admin()));
create policy destinations_admin on car_rental.destinations for all to authenticated
  using ((select car_rental.is_admin())) with check ((select car_rental.is_admin()));

-- Payment numbers are meant to be seen by customers.
create policy settings_read on car_rental.payment_settings for select to anon, authenticated using (true);
create policy settings_admin on car_rental.payment_settings for update to authenticated
  using ((select car_rental.is_admin())) with check ((select car_rental.is_admin()));

-- Bookings: admins only. Customers go through the RPCs below.
create policy bookings_admin on car_rental.bookings for all to authenticated
  using ((select car_rental.is_admin())) with check ((select car_rental.is_admin()));

grant select on car_rental.car_types, car_rental.cars, car_rental.destinations,
  car_rental.payment_settings to anon;
grant select, insert, update, delete on all tables in schema car_rental to authenticated;
grant all on all tables in schema car_rental to service_role;

-- ------------------------------------------------------------- helpers ------
create or replace function car_rental.today_ph()
returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'Asia/Manila')::date;
$$;

-- Release lapsed holds so their dates become bookable again.
create or replace function car_rental.expire_stale_holds()
returns int language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  update car_rental.bookings
     set status = 'expired'
   where status = 'awaiting_payment' and hold_expires_at < now();
  get diagnostics n = row_count;
  return n;
end; $$;

-- -------------------------------------------------------- public RPCs -------

-- Cars free for [p_start, p_end).
create or replace function car_rental.available_cars(p_start date, p_end date)
returns table (
  id uuid, name text, year int, seats int, transmission text, fuel text,
  daily_rate numeric, image_url text, features text[],
  car_type_id uuid, car_type text, type_sort int
)
language sql stable security definer set search_path = '' as $$
  select c.id, c.name, c.year, c.seats, c.transmission, c.fuel,
         c.daily_rate, c.image_url, c.features,
         t.id, t.name, t.sort_order
    from car_rental.cars c
    join car_rental.car_types t on t.id = c.car_type_id
   where c.is_active
     and p_end > p_start
     and not exists (
       select 1 from car_rental.bookings b
        where b.car_id = c.id
          and b.period && daterange(p_start, p_end, '[)')
          and (b.status in ('for_verification', 'confirmed')
               or (b.status = 'awaiting_payment' and b.hold_expires_at > now()))
     )
   order by t.sort_order, c.daily_rate, c.name;
$$;

create or replace function car_rental.new_reference()
returns text language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  ref text;
begin
  loop
    ref := 'OZR-';
    for i in 1..6 loop
      ref := ref || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from car_rental.bookings where reference = ref);
  end loop;
  return ref;
end; $$;

create or replace function car_rental.create_booking(
  p_car_id uuid,
  p_destination_id uuid,
  p_start date,
  p_end date,
  p_pickup_time time,
  p_name text,
  p_phone text,
  p_email text default null,
  p_notes text default null
)
returns json
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_car  car_rental.cars;
  v_dest car_rental.destinations;
  v_set  car_rental.payment_settings;
  v_days int;
  v_total numeric;
  v_down  numeric;
  v_row  car_rental.bookings;
begin
  if coalesce(trim(p_name), '') = '' then raise exception 'NAME_REQUIRED'; end if;
  if length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) < 10 then
    raise exception 'PHONE_INVALID';
  end if;
  if p_start is null or p_end is null or p_end <= p_start then raise exception 'DATES_INVALID'; end if;
  if p_start < car_rental.today_ph() then raise exception 'DATES_PAST'; end if;

  select * into v_car from car_rental.cars where id = p_car_id and is_active;
  if not found then raise exception 'CAR_NOT_FOUND'; end if;

  select * into v_dest from car_rental.destinations where id = p_destination_id and is_active;
  if not found then raise exception 'DESTINATION_NOT_FOUND'; end if;

  v_days := p_end - p_start;
  if v_days < v_dest.min_days then
    raise exception 'MIN_DAYS:%', v_dest.min_days;
  end if;

  select * into v_set from car_rental.payment_settings where id = 1;

  v_total := v_car.daily_rate * v_days;
  v_down  := round(v_total * v_set.downpayment_percent / 100, 2);

  perform car_rental.expire_stale_holds();

  begin
    insert into car_rental.bookings (
      reference, car_id, destination_id, destination_name, start_date, end_date,
      pickup_time, days, daily_rate, total_amount, downpayment_percent,
      downpayment_amount, customer_name, customer_phone, customer_email, notes,
      hold_expires_at
    ) values (
      car_rental.new_reference(), v_car.id, v_dest.id, v_dest.name, p_start, p_end,
      p_pickup_time, v_days, v_car.daily_rate, v_total, v_set.downpayment_percent,
      v_down, trim(p_name), trim(p_phone), nullif(trim(p_email), ''), nullif(trim(p_notes), ''),
      now() + make_interval(hours => v_set.hold_hours)
    ) returning * into v_row;
  exception when exclusion_violation then
    raise exception 'CAR_TAKEN';
  end;

  return json_build_object('reference', v_row.reference, 'token', v_row.access_token);
end; $$;

-- Everything the customer's booking page needs, gated by the secret token.
create or replace function car_rental.get_booking(p_reference text, p_token uuid)
returns json
language plpgsql stable security definer set search_path = '' as $$
declare r json;
begin
  select json_build_object(
    'id', b.id, 'reference', b.reference, 'status',
      case when b.status = 'awaiting_payment' and b.hold_expires_at < now()
           then 'expired' else b.status::text end,
    'origin', b.origin, 'destination', b.destination_name,
    'start_date', b.start_date, 'end_date', b.end_date, 'pickup_time', b.pickup_time,
    'days', b.days, 'daily_rate', b.daily_rate, 'total_amount', b.total_amount,
    'downpayment_percent', b.downpayment_percent, 'downpayment_amount', b.downpayment_amount,
    'customer_name', b.customer_name, 'customer_phone', b.customer_phone,
    'customer_email', b.customer_email, 'notes', b.notes,
    'payment_method', b.payment_method, 'payment_reference', b.payment_reference,
    'proof_uploaded_at', b.proof_uploaded_at, 'hold_expires_at', b.hold_expires_at,
    'admin_notes', b.admin_notes, 'created_at', b.created_at,
    'car', json_build_object('name', c.name, 'year', c.year, 'seats', c.seats,
      'transmission', c.transmission, 'fuel', c.fuel, 'image_url', c.image_url,
      'type', t.name)
  ) into r
    from car_rental.bookings b
    join car_rental.cars c on c.id = b.car_id
    join car_rental.car_types t on t.id = c.car_type_id
   where b.reference = upper(trim(p_reference)) and b.access_token = p_token;
  return r;
end; $$;

-- "Track my booking": reference + phone gives back the token.
create or replace function car_rental.find_booking(p_reference text, p_phone text)
returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('reference', reference, 'token', access_token)
    from car_rental.bookings
   where reference = upper(trim(p_reference))
     and right(regexp_replace(customer_phone, '\D', '', 'g'), 10)
       = right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10)
     and length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) >= 10;
$$;

-- Storage policy helper: may this object path be written as a payment proof?
-- Paths are "<booking id>/<access token>/<file>".
create or replace function car_rental.can_upload_proof(p_path text)
returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from car_rental.bookings b
     where b.id::text = split_part(p_path, '/', 1)
       and b.access_token::text = split_part(p_path, '/', 2)
       and (b.status = 'for_verification'
            or b.status = 'rejected'
            or (b.status = 'awaiting_payment' and b.hold_expires_at > now()))
  );
$$;

create or replace function car_rental.submit_payment(
  p_reference text,
  p_token uuid,
  p_method text,
  p_payment_reference text,
  p_proof_path text
)
returns json
language plpgsql volatile security definer set search_path = '' as $$
declare v car_rental.bookings;
begin
  if p_method not in ('gcash', 'maya') then raise exception 'METHOD_INVALID'; end if;
  if coalesce(p_proof_path, '') = '' then raise exception 'PROOF_REQUIRED'; end if;

  select * into v from car_rental.bookings
   where reference = upper(trim(p_reference)) and access_token = p_token
   for update;
  if not found then raise exception 'BOOKING_NOT_FOUND'; end if;

  if split_part(p_proof_path, '/', 1) <> v.id::text
     or split_part(p_proof_path, '/', 2) <> v.access_token::text then
    raise exception 'PROOF_INVALID';
  end if;

  if v.status = 'awaiting_payment' and v.hold_expires_at < now() then
    raise exception 'HOLD_EXPIRED';
  end if;
  if v.status not in ('awaiting_payment', 'for_verification', 'rejected') then
    raise exception 'STATUS_LOCKED';
  end if;

  begin
    update car_rental.bookings
       set payment_method = p_method,
           payment_reference = nullif(trim(p_payment_reference), ''),
           proof_path = p_proof_path,
           proof_uploaded_at = now(),
           status = 'for_verification'
     where id = v.id;
  exception when exclusion_violation then
    -- A rejected booking re-submitting after someone else took the dates.
    raise exception 'CAR_TAKEN';
  end;

  return json_build_object('ok', true);
end; $$;

revoke all on function car_rental.expire_stale_holds() from public, anon;
revoke all on function car_rental.new_reference() from public, anon;
grant execute on function car_rental.is_admin() to anon, authenticated;
grant execute on function car_rental.today_ph() to anon, authenticated;
grant execute on function car_rental.available_cars(date, date) to anon, authenticated;
grant execute on function car_rental.create_booking(uuid, uuid, date, date, time, text, text, text, text) to anon, authenticated;
grant execute on function car_rental.get_booking(text, uuid) to anon, authenticated;
grant execute on function car_rental.find_booking(text, text) to anon, authenticated;
grant execute on function car_rental.can_upload_proof(text) to anon, authenticated;
grant execute on function car_rental.submit_payment(text, uuid, text, text, text) to anon, authenticated;
grant execute on function car_rental.expire_stale_holds() to authenticated, service_role;

-- --------------------------------------------------------------- storage ----
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('car-rental-public', 'car-rental-public', true, 5242880,
     array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('car-rental-proofs', 'car-rental-proofs', false, 10485760,
     array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'])
on conflict (id) do nothing;

create policy car_rental_public_admin_write on storage.objects for insert to authenticated
  with check (bucket_id = 'car-rental-public' and (select car_rental.is_admin()));
create policy car_rental_public_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'car-rental-public' and (select car_rental.is_admin()));
create policy car_rental_public_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'car-rental-public' and (select car_rental.is_admin()));

create policy car_rental_proofs_customer_insert on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'car-rental-proofs' and car_rental.can_upload_proof(name));
create policy car_rental_proofs_admin_read on storage.objects for select to authenticated
  using (bucket_id = 'car-rental-proofs' and (select car_rental.is_admin()));

-- ------------------------------------------------------------- cron ---------
select cron.schedule('car-rental-expire-holds', '*/10 * * * *',
  $$select car_rental.expire_stale_holds()$$);

-- ------------------------------------------------------------- seed ---------
insert into car_rental.car_types (name, description, sort_order) values
  ('Sedan',  'Comfortable and fuel-efficient for city and highway', 1),
  ('MPV',    'Room for the whole family',                           2),
  ('SUV',    'High clearance for long, rough roads',                3),
  ('Pickup', 'Load space for cargo and gear',                       4),
  ('Van',    'Groups of up to 15',                                  5);

insert into car_rental.cars (car_type_id, name, year, seats, transmission, fuel, daily_rate, features)
select t.id, v.name, v.year, v.seats, v.trans, v.fuel, v.rate, v.features
  from (values
    ('Sedan',  'Toyota Vios',          2023,  5, 'automatic', 'gasoline', 1800, array['Air-conditioned','Bluetooth audio','Fuel-efficient']),
    ('Sedan',  'Mitsubishi Mirage G4', 2022,  5, 'manual',    'gasoline', 1500, array['Air-conditioned','Fuel-efficient']),
    ('MPV',    'Toyota Innova',        2023,  7, 'automatic', 'diesel',   2800, array['Air-conditioned','7 seats','Roof vents']),
    ('MPV',    'Mitsubishi Xpander',   2023,  7, 'automatic', 'gasoline', 2500, array['Air-conditioned','7 seats','Apple CarPlay']),
    ('SUV',    'Toyota Fortuner',      2023,  7, 'automatic', 'diesel',   3500, array['4x2','Air-conditioned','Dashcam']),
    ('SUV',    'Mitsubishi Montero Sport', 2022, 7, 'automatic', 'diesel', 3500, array['Air-conditioned','Dashcam','Rear camera']),
    ('Pickup', 'Nissan Navara',        2022,  5, 'manual',    'diesel',   3000, array['4x4','Cargo bed','Air-conditioned']),
    ('Van',    'Toyota HiAce GL Grandia', 2023, 12, 'automatic', 'diesel', 4500, array['12 seats','Dual A/C','Luggage space'])
  ) as v(type, name, year, seats, trans, fuel, rate, features)
  join car_rental.car_types t on t.name = v.type;

insert into car_rental.destinations (name, area, min_days, sort_order) values
  ('Within Ozamiz City',  'Misamis Occidental', 1, 1),
  ('Tangub City',         'Misamis Occidental', 1, 2),
  ('Clarin',              'Misamis Occidental', 1, 3),
  ('Oroquieta City',      'Misamis Occidental', 1, 4),
  ('Iligan City',         'Lanao del Norte',    2, 10),
  ('Pagadian City',       'Zamboanga del Sur',  2, 11),
  ('Sapang Dalaga',       'Misamis Occidental', 2, 12),
  ('Davao Region',        'Davao',              4, 20),
  ('General Santos Region', 'SOCCSKSARGEN',     4, 21),
  ('Surigao',             'Caraga',             4, 22);

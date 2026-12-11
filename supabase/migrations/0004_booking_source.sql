-- Staff can add bookings for customers who didn't use the website. `source`
-- records how the customer reached us; everything so far came via the website.
alter table car_rental.bookings
  add column source text not null default 'website'
  check (source in ('website', 'walk_in', 'phone', 'facebook'));

-- Admin-only wrapper around create_booking, so staff bookings get the same
-- pricing, minimum days and double-booking rules as the website's. Paid ones
-- are confirmed right away; unpaid ones keep the normal hold.
create or replace function car_rental.admin_create_booking(
  p_source text,
  p_paid boolean,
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
returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ref text;
  v_id  uuid;
begin
  if not car_rental.is_admin() then raise exception 'NOT_ADMIN'; end if;
  if p_source is null or p_source not in ('walk_in', 'phone', 'facebook') then
    raise exception 'SOURCE_REQUIRED';
  end if;

  v_ref := car_rental.create_booking(
    p_car_id, p_destination_id, p_start, p_end, p_pickup_time,
    p_name, p_phone, p_email, p_notes
  ) ->> 'reference';

  update car_rental.bookings
     set source          = p_source,
         status          = case when p_paid then 'confirmed'::car_rental.booking_status else status end,
         hold_expires_at = case when p_paid then null else hold_expires_at end,
         reviewed_by     = case when p_paid then auth.uid() end,
         reviewed_at     = case when p_paid then now() end
   where reference = v_ref
  returning id into v_id;

  return v_id;
end; $$;

revoke all on function car_rental.admin_create_booking(text, boolean, uuid, uuid, date, date, time, text, text, text, text) from public, anon;
grant execute on function car_rental.admin_create_booking(text, boolean, uuid, uuid, date, date, time, text, text, text, text) to authenticated;

-- "Find your reservation" accepts either the booking reference or the mobile
-- number used. The reference is a random 6-character code (32^6 ≈ 1 billion),
-- so on its own it is as hard to guess as the reference + phone pair was.

-- Reference alone: give back the access token for that booking.
create or replace function car_rental.find_booking_by_reference(p_reference text)
returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('reference', reference, 'token', access_token)
    from car_rental.bookings
   where reference = upper(trim(p_reference));
$$;

-- Mobile number alone: that number's recent bookings, newest first, with only
-- what's needed to pick one (no name, email or amounts).
create or replace function car_rental.find_bookings_by_phone(p_phone text)
returns json
language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(x order by x.created_at desc), '[]'::json)
    from (
      select b.reference, b.access_token as token, b.start_date, b.end_date, b.created_at,
             c.name as car,
             case when b.status = 'awaiting_payment' and b.hold_expires_at < now()
                  then 'expired' else b.status::text end as status
        from car_rental.bookings b
        join car_rental.cars c on c.id = b.car_id
       where length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) >= 10
         and right(regexp_replace(b.customer_phone, '\D', '', 'g'), 10)
           = right(regexp_replace(p_phone, '\D', '', 'g'), 10)
       order by b.created_at desc
       limit 10
    ) x;
$$;

revoke all on function car_rental.find_booking_by_reference(text) from public;
revoke all on function car_rental.find_bookings_by_phone(text) from public;
grant execute on function car_rental.find_booking_by_reference(text) to anon, authenticated;
grant execute on function car_rental.find_bookings_by_phone(text) to anon, authenticated;

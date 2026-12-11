-- Collections report: remember when money came in. Confirming a booking means
-- its downpayment was received; completing it means the balance was too.
-- (reviewed_at can't tell us: every later change overwrites it.)
alter table car_rental.bookings
  add column confirmed_at timestamptz,
  add column completed_at timestamptz;

-- Best estimate for existing bookings. Already-cancelled ones are left out:
-- nothing on record says whether they had paid.
update car_rental.bookings
   set confirmed_at = coalesce(proof_uploaded_at, case when status = 'confirmed' then reviewed_at end, created_at),
       completed_at = case when status = 'completed' then coalesce(reviewed_at, updated_at) end
 where status in ('confirmed', 'completed');

create or replace function car_rental.stamp_collection_dates()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status = 'confirmed' and new.confirmed_at is null then
    new.confirmed_at := now();
  elsif new.status = 'completed' and new.completed_at is null then
    new.completed_at := now();
  end if;
  return new;
end; $$;

create trigger bookings_collection_dates before insert or update of status on car_rental.bookings
  for each row execute function car_rental.stamp_collection_dates();

create index on car_rental.bookings (confirmed_at);
create index on car_rental.bookings (completed_at);

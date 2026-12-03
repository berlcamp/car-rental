# Ozamiz Car Rental

Booking and reservation system: Next.js 16 (App Router) + Supabase, deployable on Vercel.

## Customer flow
1. **Home (`/`)**: origin is fixed to Ozamiz City. The customer picks a destination, pickup and return dates, and a pickup time. The return date moves forward automatically to meet the destination's minimum days.
2. **Available cars (`/cars`)**: only cars with no overlapping booking are shown, with the total and the 50% downpayment.
3. **Reserve (`/book`)**: name and mobile number. The car is held for *hold hours* (default 3).
4. **Booking page (`/booking/OZR-XXXXXX?t=…`)**: pay by GCash or Maya (number, QR, copy buttons), then upload the proof screenshot. The status goes Reserved → Paid → Confirmed.
5. **Track (`/track`)**: the booking reference or the mobile number used reopens the booking. A number with several bookings shows a short list (reference, car, dates, status) to pick from.

## Admin (`/admin`)
Sign in with Google (Supabase OAuth). Only users listed in `car_rental.admins` get access.
- **Dashboard**: payments to verify, upcoming trips, pickups and returns today, value for the month.
- **Bookings**: filter and search, view the proof, then confirm, reject (with a reason the customer sees), cancel, or mark completed.
- **Fleet**: cars (photo, type, daily rate, seats, plate, active) and car types.
- **Places**: destinations and their minimum rental days.
- **Settings**: GCash/Maya name, number and QR, downpayment %, hold hours, contact number.

## Minimum days (seeded, editable in Places)
Every Mindanao city and municipality reachable by road from Ozamiz City (388 places; island towns that need a ferry are left out). Minimum days come from the road distance from Ozamiz (OpenStreetMap via OSRM):

| Road distance | Min days | Examples |
|---|---|---|
| up to 100 km | 1 | Oroquieta, Tangub, Iligan, Pagadian, Sapang Dalaga |
| 101–200 km | 2 | Dipolog, Cagayan de Oro, Cotabato City |
| 201–350 km | 3 | Malaybalay, Valencia, Kidapawan, Koronadal |
| over 350 km | 4 | Davao, General Santos, Zamboanga, Butuan, Surigao |

Data: `supabase/migrations/0002_mindanao_destinations.sql` (`sort_order` = road km, so lists read nearest first).

## Database
Everything lives in the `car_rental` schema (`supabase/migrations/0001_car_rental.sql`).
- An exclusion constraint makes double-booking a car impossible, even under concurrent requests.
- Customers never read tables directly. They go through `SECURITY DEFINER` RPCs gated by a per-booking secret token.
- Storage: `car-rental-public` (car photos, QR codes) and `car-rental-proofs` (private; only admins can read).
- `pg_cron` expires unpaid holds every 10 minutes.

One-time project setup (already done on `lvcbmopdstvupjpytjbb`):
- Add `car_rental` to the API's exposed schemas.
- Insert admin users: `insert into car_rental.admins (user_id) select id from auth.users where email = '…';`

## Run
```bash
cp .env.example .env.local   # fill in URL + publishable key
npm install
npm run dev
```

## Deploy (Vercel)
Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the Vercel project, then `vercel --prod`.

export type BookingStatus =
  | "awaiting_payment"
  | "for_verification"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "expired"
  | "completed";

export type BookingSource = "website" | "walk_in" | "phone" | "facebook";

export type CarType = { id: string; name: string; description: string | null; sort_order: number };

export type Car = {
  id: string;
  car_type_id: string;
  name: string;
  year: number | null;
  plate_no: string | null;
  seats: number;
  transmission: "automatic" | "manual";
  fuel: "gasoline" | "diesel" | "hybrid" | "electric";
  daily_rate: number;
  image_url: string | null;
  features: string[];
  is_active: boolean;
};

export type AvailableCar = Pick<
  Car,
  "id" | "name" | "year" | "seats" | "transmission" | "fuel" | "daily_rate" | "image_url" | "features" | "car_type_id"
> & { car_type: string; type_sort: number };

export type Destination = {
  id: string;
  name: string;
  area: string;
  min_days: number;
  sort_order: number;
  is_active: boolean;
};

export type PaymentSettings = {
  id: number;
  business_name: string;
  contact_phone: string | null;
  downpayment_percent: number;
  hold_hours: number;
  gcash_enabled: boolean;
  gcash_name: string | null;
  gcash_number: string | null;
  gcash_qr_url: string | null;
  maya_enabled: boolean;
  maya_name: string | null;
  maya_number: string | null;
  maya_qr_url: string | null;
  instructions: string | null;
};

export type CustomerBooking = {
  id: string;
  reference: string;
  status: BookingStatus;
  origin: string;
  destination: string;
  start_date: string;
  end_date: string;
  pickup_time: string | null;
  days: number;
  daily_rate: number;
  total_amount: number;
  downpayment_percent: number;
  downpayment_amount: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  notes: string | null;
  payment_method: "gcash" | "maya" | null;
  payment_reference: string | null;
  proof_uploaded_at: string | null;
  hold_expires_at: string | null;
  admin_notes: string | null;
  created_at: string;
  car: {
    name: string;
    year: number | null;
    seats: number;
    transmission: string;
    fuel: string;
    image_url: string | null;
    type: string;
  };
};

export type AdminBooking = {
  id: string;
  reference: string;
  car_id: string;
  destination_name: string;
  origin: string;
  start_date: string;
  end_date: string;
  pickup_time: string | null;
  days: number;
  daily_rate: number;
  total_amount: number;
  downpayment_percent: number;
  downpayment_amount: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  notes: string | null;
  payment_method: "gcash" | "maya" | null;
  payment_reference: string | null;
  source: BookingSource;
  proof_path: string | null;
  proof_uploaded_at: string | null;
  status: BookingStatus;
  hold_expires_at: string | null;
  admin_notes: string | null;
  reviewed_at: string | null;
  created_at: string;
  cars?: { name: string; plate_no: string | null; image_url: string | null; car_types: { name: string } | null } | null;
};

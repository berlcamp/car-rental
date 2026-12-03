/**
 * This Supabase project is shared with other apps. Everything the car rental
 * owns lives in the `car_rental` schema, and its auth cookie is namespaced so
 * signing out here never signs someone out of a sibling app.
 */
export const SCHEMA = "car_rental" as const;
export const COOKIE_NAME = "car-rental-auth" as const;

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const PUBLIC_BUCKET = "car-rental-public";
export const PROOF_BUCKET = "car-rental-proofs";

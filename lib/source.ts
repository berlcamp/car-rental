import type { BookingSource } from "./types";

/** How a booking reached us. "website" is the customer's own online booking. */
export const SOURCE: Record<BookingSource, string> = {
  website: "Website",
  walk_in: "Walk-in",
  phone: "Phone call",
  facebook: "Facebook",
};

/** The ones staff can pick when adding a booking themselves. */
export const STAFF_SOURCES = ["walk_in", "phone", "facebook"] as const satisfies readonly BookingSource[];

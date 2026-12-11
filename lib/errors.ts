/** Turn the RPCs' terse exception codes into sentences a customer can act on. */
export function friendlyError(message: string | undefined | null): string {
  const m = message ?? "";
  if (m.startsWith("MIN_DAYS:")) {
    const n = m.split(":")[1];
    return `This destination needs at least ${n} days of rental.`;
  }
  const map: Record<string, string> = {
    NAME_REQUIRED: "Please enter your full name.",
    PHONE_INVALID: "Please enter a valid mobile number (e.g. 0917 123 4567).",
    DATES_INVALID: "The return date must be after the pickup date.",
    DATES_PAST: "The pickup date can't be in the past.",
    CAR_NOT_FOUND: "That car is no longer available. Please pick another.",
    DESTINATION_NOT_FOUND: "Please choose a destination.",
    CAR_TAKEN: "Someone just booked this car for those dates. Please choose another car.",
    SOURCE_REQUIRED: "Choose walk-in, phone call or Facebook.",
    METHOD_INVALID: "Please choose GCash or Maya.",
    PROOF_REQUIRED: "Please upload your proof of payment.",
    PROOF_INVALID: "The upload didn't go through. Please try again.",
    BOOKING_NOT_FOUND: "We couldn't find that booking.",
    HOLD_EXPIRED: "Your reservation hold has expired. Please book again.",
    STATUS_LOCKED: "This booking can no longer be changed.",
  };
  for (const [code, text] of Object.entries(map)) if (m.includes(code)) return text;
  return "Something went wrong. Please try again.";
}

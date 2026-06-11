// Booking window rule (client side): a venue may be requested no sooner than
// 1 month from today and no later than the end of the current year.

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function getBookingWindow(): { min: string; max: string } {
  const today = new Date();
  const min = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  min.setMonth(min.getMonth() + 1); // +1 month
  const max = new Date(today.getFullYear(), 11, 31); // 31 December, current year
  return { min: iso(min), max: iso(max) };
}

/** True when `date` (yyyy-mm-dd) is inside the allowed booking window. */
export function isWithinBookingWindow(date: string): boolean {
  if (!date) return false;
  const { min, max } = getBookingWindow();
  return date >= min && date <= max;
}

import { describe, it, expect } from "vitest";
import { getBookingWindow, isWithinBookingWindow } from "./bookingWindow";

describe("booking window", () => {
  it("max is 31 December of the current year", () => {
    const { max } = getBookingWindow();
    expect(max).toBe(`${new Date().getFullYear()}-12-31`);
  });

  it("min is ~1 month ahead of today", () => {
    const { min } = getBookingWindow();
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const minDate = new Date(`${min}T00:00:00`);
    const diffDays = Math.round((minDate.getTime() - startOfToday.getTime()) / 86400000);
    expect(diffDays).toBeGreaterThanOrEqual(28);
    expect(diffDays).toBeLessThanOrEqual(31);
  });

  it("rejects dates outside the window", () => {
    const { min, max } = getBookingWindow();
    expect(isWithinBookingWindow("2000-01-01")).toBe(false);
    // when the window is non-empty, its bounds are inside it
    if (min <= max) {
      expect(isWithinBookingWindow(min)).toBe(true);
      expect(isWithinBookingWindow(max)).toBe(true);
    }
  });
});

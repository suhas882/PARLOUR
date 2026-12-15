import { describe, expect, it } from "vitest";

import { getBookingDateMinimum, isValidBookingDate } from "../lib/booking-date";

describe("booking date validation", () => {
  it("uses the business timezone when determining the earliest booking date", () => {
    expect(getBookingDateMinimum(new Date("2026-12-13T19:00:00.000Z"))).toBe("2026-12-14");
  });

  it("accepts today and future dates but rejects past or impossible dates", () => {
    expect(isValidBookingDate("2026-12-14", "2026-12-14")).toBe(true);
    expect(isValidBookingDate("2026-12-15", "2026-12-14")).toBe(true);
    expect(isValidBookingDate("2026-12-13", "2026-12-14")).toBe(false);
    expect(isValidBookingDate("2026-02-30", "2026-02-01")).toBe(false);
  });
});

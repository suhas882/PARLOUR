import { afterEach, describe, expect, it, vi } from "vitest";

import { submitBooking } from "../lib/booking.functions";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("booking submission", () => {
  it("posts optional email as an empty string accepted by the existing API", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await submitBooking({
      name: "Integration Test",
      phone: "9876543210",
      email: null,
      service: "Bridal Makeup",
      date: "2026-12-16",
      time: "12:00",
      notes: "Test only",
    });

    const [url, options] = fetchMock.mock.calls[0]!;
    expect(url).toBe("/api/bookings/");
    expect(JSON.parse(String(options?.body))).toMatchObject({ email: "" });
    expect(result).toEqual({ ok: true });
  });
});

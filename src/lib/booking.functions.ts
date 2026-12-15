export interface BookingRequest {
  name: string;
  phone: string;
  email: string | null;
  service: string;
  date: string;
  time: string;
  notes: string;
}

const API_BASE_URL = (import.meta.env["VITE_API_BASE_URL"] ?? "").replace(/\/$/, "");

export async function submitBooking({ email, ...booking }: BookingRequest) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/bookings/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...booking, email: email ?? "" }),
    });

    if (!response.ok) {
      console.error("Booking backend failed", response.status, await response.text());
      return { ok: false as const };
    }

    fetch(`${API_BASE_URL}/api/analytics/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: "booking_request" }),
    }).catch((error: unknown) => {
      console.error("Booking analytics request failed", error);
    });

    return { ok: true as const };
  } catch (error) {
    console.error("Booking backend unreachable", error);
    return { ok: false as const };
  }
}

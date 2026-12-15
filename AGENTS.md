# Project guidance

- Preserve the studio's existing branding, service information, and contact details.
- Booking requests must continue through `submitBooking` in
  `src/lib/booking.functions.ts` to the same-origin `/api/bookings/` endpoint.
  The existing Python API forwards requests to Make.com; do not bypass it.
- Configure external spreadsheet actions and credentials in Make.com. Never
  commit integration credentials or customer data to this repository.
- Preserve the Google and Microsoft/Bing Search Console verification files in
  `public`.
- Follow the existing React, TypeScript, Vite, and Tailwind CSS patterns. Keep
  changes focused and run the relevant tests and build.

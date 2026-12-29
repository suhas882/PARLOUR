# Varshini Beauty Glow Studio

Professional beauty, bridal makeup, hair, skincare and spa services in Chirala.

## Development

Install dependencies with npm, then start the local development server:

```sh
npm install
npm run dev
```

Run the production build and tests with:

```sh
npm run build
npm test
```

## Booking integration

On Vercel, the appointment form posts to the same-origin `/api/bookings/`
endpoint. The GitHub Pages build sends requests to that endpoint on the existing
Vercel deployment. The Python API stores the request and forwards its fields to
the configured Make.com webhook. Optional email is sent as an empty string
because the current API expects a string. Booking fields are `name`, `phone`,
`email`, `service`, `date`, `time`, and `notes`.

Set the `MAKE_WEBHOOK_URL` environment variable in Vercel to the Make.com webhook
address. Without it, bookings are stored but do not reach Google Sheets.

The Google Sheets connection and spreadsheet mapping are managed in Make.com.
Never commit webhook URLs, integration credentials, or customer data.

## API

The API has no admin login. It accepts booking requests and serves public content, but never returns
bookings; manage those in Google Sheets. Run its tests with `python -m unittest discover -s tests`.

## Deployment

The Vercel static build serves the Vite app from `dist`, preserves the existing
Python API routes, and rewrites client-side service routes to the app entry.
Google and Microsoft/Bing Search Console verification files remain in `public`.

GitHub Pages is built and deployed by `.github/workflows/deploy-pages.yml`. Set
the repository's Pages source to **GitHub Actions** in Settings → Pages. The
Pages build uses `/PARLOUR/` as its base path and forwards booking requests to
the existing Vercel API.

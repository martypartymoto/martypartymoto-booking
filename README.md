# MartyPartyMoto Service Booking

A lightweight motorcycle workshop booking site built with React, TypeScript, Vite, and Supabase. It includes a customer request flow, availability checks, secure admin login, status management, and a “Motorcycles in workshop” queue.

Business profile: MartyPartyMoto — motorcycle, ATV, and e-moto workshop in село Елесница, Елин Пелин, Bulgaria. The shop accepts customers only after an appointment is arranged by phone or through the website. Phone: +359 896 303 061.

## Run locally

```bash
npm install
copy .env.example .env.local
npm run dev
```

Without env vars the UI runs in demo mode (the public form works locally and the owner dashboard accepts any non-empty demo credentials). Production bookings require Supabase configuration.

## Supabase setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Authentication → Users, create the owner user. In that user’s app metadata set `{ "role": "admin" }` (or use a small server-side admin script with the service key; never put the service key in this frontend).
4. Copy the project URL and anon key into `.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Add those same variables to Cloudflare Pages → Settings → Environment variables.

The partial unique index prevents two active bookings from sharing a date/time. The `get_available_slots` database function hides both bookings and blocked slots from customers and is used by the form. RLS allows public inserts only as Pending; only authenticated users with `app_metadata.role = admin` can read or manage private data. The owner dashboard includes blocked-day/time management and an anonymization action for completed records; anonymization is irreversible and keeps only a non-identifying operational record.

## Deploy with Cloudflare Pages

Push this folder to a GitHub repository. In Cloudflare Pages, create a project from that repository, choose “Vite”, set build command `npm run build`, output directory `dist`, and add the two `VITE_` environment variables. Cloudflare’s free `pages.dev` subdomain is sufficient.

## Operational notes

Bookings are never automatically removed when their appointment date passes. Keep them through Completed or Cancelled, then periodically export/anonymize completed records according to the workshop’s retention needs. Before launch, test the request flow, admin sign-in, a blocked slot, a status change, and two simultaneous requests for the same slot in the Supabase project.

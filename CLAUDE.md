@AGENTS.md
# Sales Tax Lookup

## Project
A Next.js (App Router) web app where users enter a US zip code and get back the sales tax rate for that location.

## Stack
- Next.js 14+ with App Router
- TypeScript
- Tailwind CSS

## Core Feature
- Single-page UI with a zip code input field and a submit button
- On submit, call a server-side API route (`/api/tax-rate`) that fetches the sales tax rate for the given zip
- Display the result clearly (state, county, city rates if available)
- Handle invalid zip codes and API errors gracefully

## API
Use the TaxJar API (or a free alternative like the Avalara sandbox or ziptasticapi.com for zip-to-location, combined with a tax rate source). Store any API keys in `.env.local`.

## Code Style
- Keep components small and focused
- Server actions or API routes for all external calls (never expose API keys to the client)
- Clean, minimal UI

## Data Layer
- SQLite database at `/data/sales_tax.db` seeded from CSV files in `/data/csv/`
- One CSV per state: new_jersey.csv, new_york.csv, pennsylvania.csv, florida.texas.csv, texas.csv
- CSV columns: zip_code, state, state_rate, county_name, county_rate, city_name, city_rate, combined_rate
- Seed script: `scripts/seed.ts` — run with `npx ts-node scripts/seed.ts`
- API route queries SQLite directly using better-sqlite3 (no external tax API needed)
- Add `/data/sales_tax.db` to .gitignore (generated file)
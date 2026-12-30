# Golden Care NC LLC website

Next.js website, family portal (`/portal`) and staff dashboard (`/admin`), with Supabase for accounts and data.

- `app/(site)` public pages. Text for service, area and blog pages lives in the Supabase `pages` table and is edited at `/admin/pages`.
- `app/portal` customers: care requests, visits, messages, details.
- `app/admin` staff: requests, customers, visits, messages, pages, testimonials, team access, settings.
- `lib/modules.ts` defines every dashboard section (fields, filters, who can use it). One engine in `lib/records.ts`, `app/record-actions.ts` and `app/admin/m` gives each one search, sorting, forms, bulk status, bulk delete and CSV export.
- `supabase/migrations` database setup. Run them in order; the dashboard needs both. `supabase/content.json` is the page content imported from the old WordPress site.

Roles: `customer`, `staff`, `admin`, `super_admin`. New accounts are always customers. Only a super admin can raise a role.

## Run
`npm install`, then `npm run dev`. For production use the `Dockerfile` (port 3000). No secret keys are needed.

## Before launch
In Supabase, Authentication: set Site URL to `https://goldencarenc.com`, add `https://goldencarenc.com/auth/callback` to redirect URLs, and connect an SMTP sender so customers receive sign-up emails.

Resident, medication, incident and billing records are locked by the database until a super admin confirms at `/admin/privacy` that HIPAA agreements are in place with Supabase and the host.

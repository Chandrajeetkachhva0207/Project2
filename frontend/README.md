# Vaishnavi Travels — frontend completion

## Inspection report

The supplied ZIP is a TanStack Start / React template with shared UI controls, generated authentication scaffolding, and a nine-table SQL migration. Its only content route was the blank template index; no completed dashboard, driver pages, duty forms, signature canvas, PDF implementation, or application API call sites were present. No record exports or uploaded receipt bytes were bundled. Sensitive environment files and repository metadata were excluded.

The existing TanStack bootstrap and controls are reused. Imported SQL and integration scaffolding are preserved unchanged under `.lovable/source-reference/`, not executed or connected. No Cloud activation, database migration, authentication replacement, or external-service cutover was performed. The migrate-external-project inspection workflow shaped this review; this is frontend completion, not a completed production migration.

## Completed frontend

- Admin overview with calculated duty/fleet counts, schedule, activity chart, and expense summary.
- Searchable duty management, status/date filters, creation validation, details, editing of upcoming duties, cancellation, and confirmed deletion.
- Driver, vehicle, and customer directories with add/edit/delete forms; assigned records cannot be deleted.
- Completed-duty list and date-filtered expense reports with actual CSV download.
- Mobile driver dashboard with assigned-duty demo filtering and upcoming/ongoing/completed tabs.
- Start and stop actions with valid odometer readings, elapsed duration, and computed distance; no fake GPS tracking.
- Fuel, parking, toll, and other entries, receipt-image upload/preview/download, transaction deletion, and automatic expense breakdowns.
- Real mouse/touch signature canvas, clearing, empty-signature rejection, confirmation, saved image preview, and signed duty completion.
- Digital slip with customer/passenger/driver/vehicle/journey/odometer/transaction/signature details, frontend PDF download, print layout, and native file sharing where supported (PDF download fallback otherwise).
- Unique page titles and descriptions, mobile navigation, empty/error/success states, and desktop/tablet/mobile layouts.
- Settings was not in the uploaded application, so no unrequested settings page was added.

## Demo data and missing connections

**Every application record currently uses the explicitly labeled temporary frontend demo repository.** Changes and receipt/signature image data exist only in memory and reset on page refresh. Nothing is permanently stored or sent to an existing backend. PDF and CSV files are real browser-generated downloads, but their records are demo/session data.

Missing production connections: existing database reads/writes, customer relations by original IDs, login/logout/session handling, role enforcement, assigned-driver access boundaries, receipt/signature object storage, and existing duty workflow RPC wiring. The driver selector and filtering are test conveniences, not authorization; the admin and driver pages are intentionally accessible in this frontend-only preview. A secure production release must wire the preserved existing backend and test its access policies. No user migration is needed or performed in this scope.

The source schema's `stop_duty` RPC marks duties completed before signature creation; this preview keeps a stopped journey ongoing until signed and explicitly completed. The existing-backend adapter must reconcile that sequencing without changing the schema unnecessarily. The source signature policy requires completed status. Original foreign-key IDs and data relationships must be supplied by the existing backend, not inferred from company names.

No customer fare, pricing, invoice, live GPS, or permanent storage integration is configured. Total amount is clearly identified as recorded expenses only. Imported completed sample records have no fabricated signature; their slips are unsigned previews until real signatures exist.

## Environment variables

**Frontend demo: none required.**

For later reuse of the existing generated backend client, its source expects `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in browser configuration. Existing server-only scaffolding names `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and (only for privileged operations) `SUPABASE_SERVICE_ROLE_KEY`. No active app code currently imports that scaffold or requires these values. Never put a private/service-role key in a `VITE_` variable. The migration-runtime and cron helper variables are not needed for this frontend. No credentials were imported or requested.

## Run locally

Install Bun and a supported Node.js version, open this repository's folder, then run:

```sh
bun install
bun run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). Keep the pinned TanStack package versions. Use `bun run build` for a production build outside the Lovable editor and `bun run preview` to serve it locally. Refreshing resets the demo repository by design.

## Verification

```sh
bunx vitest run src/features/travels/model.test.ts src/test/app-routing.test.tsx --maxWorkers=2
```

Browser-verified: all 11 content routes; create → read → start → fuel → expense → stop → draw/clear/confirm signature → complete → driver readback → signed slip → real PDF download. The downloaded PDF was parsed to verify actual customer details, 180 km, INR 2,220, and embedded signature imagery. Print button invocation and print-only layout were checked; an actual physical printer was not tested. CSV export, directory create/edit/delete, duty edit/cancel, filters, receipt upload/readback/deletion, unsupported-share download fallback, touch signing, mobile navigation, and 390px/768px layouts were also verified. Native share-sheet behavior on a supported physical device remains device-dependent and unverified. No client runtime errors were observed; the automatic build passed.

**Ready:** Complete frontend demo and browser-generated duty documents.
**Still needed:** Existing database/authentication/storage integration and authenticated production verification, intentionally deferred under the frontend-first request.

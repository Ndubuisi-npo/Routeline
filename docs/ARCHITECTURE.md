# CTOS frontend architecture

Vue 3 (`<script setup>`, plain JavaScript) · Vite · Tailwind CSS v4 · Pinia · Vue Router · `@lucide/vue` icons.
The UI design is the Routeline design (stone palette `#0C0A09 / #57534E / #A8A29E / #E7E5E4 / #FAFAF9`, accent green `#15803D`, Inter font).
Everything talks to the real Laravel/Sanctum API (see `src/api`). There is no mock data in the app.

## Folder map

```
src/
  config.js            API base URL, storage keys, FEATURES flags, defaults
  main.js, App.vue     bootstrap, <router-view/> + <ToastHost/>
  router/index.js      routes + guards (auth, guestOnly, page access by role)
  api/                 one module per resource; http.js is the only place that calls fetch
    http.js            request(), ApiError, fetchAllPages(), toFormData(), token storage, 401 hooks
    adapters.js        raw API payload -> flat UI shape (adaptTrip, adaptBooking, adaptVehicle ...)
    auth.js staff.js terminals.js routes.js vehicles.js drivers.js trips.js bookings.js publicApi.js customer.js
  stores/              Pinia: session (staff), customer (passenger), toast
  utils/               money, datetime, csv, paginate, reasons (error copy), styles (class strings), permissions, labels, bookings
  components/ui/       Badge ConfirmDialog EmptyState ErrorNotice Field PageHeader Pagination SelectFilter SlideOver Spinner Tabs ToastHost
  components/booking/  SeatPicker, LoadBar, TripStatusPill, BookingStatusPill, TicketStatusPill
  layouts/             AppShell (staff sidebar + header), AuthLayout (card on dotted backdrop)
  pages/               one view per route; feature components live in components/<feature>/
  lib/                 pure domain helpers (fleet catalogue, licence classes, driver assignment checks, routes)
```

## Rules

1. **Data comes only from `src/api/*`.** Components never call `fetch`. Services throw `ApiError`
   (`status`, `message`, `reason`, `errors`, `fieldError(name)`); catch it and use `describeError(err)`
   from `utils/reasons.js` for friendly text, or render `<ErrorNotice :error="err" />`.
2. **Lists are paginated server side.** Services return `{ data, meta, links, summary? }`; pass `meta`
   to `<Pagination>`. For dropdowns use the `listAll*` helpers (they walk every page). Never filter only page 1 locally
   when the API supports `search`/`status` filters; send them and reload (debounce search by about 350 ms).
3. **Money** is a two-decimal string; format with `formatMoney(value, currency)`.
4. **Permissions:** `useSessionStore()` exposes `can('bookings.sell')`, `canSee('fleet')`, `canSeeTab('boarding')`, `ownSalesOnly`.
   Hide buttons the role cannot use, but the API's 403 is the source of truth: always show the server error.
5. **Feedback:** success and failure notices use `const toast = useToast()` (`toast('Saved')`, `toast(msg, 'error')`).
   Never use `alert()`/`confirm()`; use `<ConfirmDialog>`.
6. **Styling:** use the class strings in `utils/styles.js` (`primaryButtonClass`, `fieldClass` ...) and Tailwind arbitrary colours
   from the palette above. Drawers use `<SlideOver>`.
7. **Business rules that mirror the backend** (licence class ranking, assignment pre-flight checks, vehicle road-readiness)
   live in `src/lib` and are only hints; the API decides.
8. Auth screens that the API cannot back yet are behind `FEATURES` in `config.js` (password reset, MFA, staff activation).

## Role-based navigation
`utils/permissions.js` maps the permission slugs the API stores on staff (`terminal_manager`, `route_manager`, `cashier`, `agent`,
`dispatcher`, `fleet_manager`, `auditor`, `support`, `driver`) to pages, Tickets tabs and actions. `super_admin` (and the other
`FULL_ACCESS_ROLES`) see everything. A user with several slugs gets the union. Confirm the real rules with the backend.

## Public surface
`/book` is the passenger booking site (no staff login). It uses the customer store (separate token key) and `api/publicApi.js`, `api/customer.js`.
Payment: `POST /pay` returns `access_code`; open Paystack inline (`PaystackPop().resumeTransaction(access_code)`) or redirect to
`authorization_url`, then call `verifyPayment` (safe to repeat). No Paystack key is ever in the client.

## Run
```
npm install
npm run dev      # set VITE_API_BASE_URL in .env to point at another backend
npm run build
```

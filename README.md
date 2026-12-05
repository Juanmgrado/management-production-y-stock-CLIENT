# Production & Stock Management — Client

React/TypeScript frontend for the [Production & Stock Management API](https://github.com/Juanmgrado/management-production-y-stock-API). Cookie-based auth, role-aware UI (admin vs. regular user), product catalog with stock movements and inventory adjustments, and user management.

## Features

- 🔐 **Auth**: login with a "remember session" toggle, automatic token refresh on 401, logout, change-password screen.
- 🙋 **Account**: edit your own profile picture (resized/cropped client-side before upload) — shown as a thumbnail in the navbar next to your email.
- 👥 **Roles**: admin-only screens (Users, Adjustments) and controls (product create/edit/delete) are hidden and route-guarded for non-admins; self-lockout is prevented in the UI (mirrors the API's own guard).
- 📦 **Products**: filters (stock range, status, sort), pagination, create/edit/deactivate, color-coded stock badge (out / low / healthy).
- 🔄 **Stock movements**: register IN/OUT movements per product and browse the full history with filters.
- 🧮 **Inventory adjustments** (admin): correct a product's stock to a counted value, with reason/note and a history view.
- 🧑‍💼 **User management** (admin): create, edit, deactivate/reactivate, filter, paginate.
- 🖥️ **Dashboard**: active products, low-stock count, movements registered, active users (admin).
- 📱 **Responsive nav**: collapses into a hamburger menu below the `md` breakpoint.
- 🌐 **i18n**: English and Spanish, switchable at runtime (login screen and navbar) and persisted in `localStorage`; defaults to English.
- 🔔 **UX**: success toasts, confirmation prompts on destructive actions, an error boundary instead of a blank screen on a crash.

## Tech Stack

| Area        | Technology                      |
| ----------- | -------------------------------- |
| Framework   | React 19                         |
| Language    | TypeScript                       |
| Build tool  | Vite                             |
| Routing     | React Router 8                   |
| Server state| TanStack Query 5                 |
| Styling     | Tailwind CSS 4                   |
| i18n        | i18next / react-i18next          |
| Testing     | Vitest + Testing Library         |

## Architecture

```
api/        thin fetch wrappers per resource (auth, products, users, movements, adjustments)
  client.ts   shared fetch core: credentials, JSON unwrapping, 401 → refresh → retry
hooks/      React Query hooks per resource (list + mutations), one source of truth for query keys
context/    AuthContext/AuthProvider (session), ToastContext/ToastProvider (notifications)
components/ screens and the pieces they're built from (filters, rows, forms)
```

Session state lives in `AuthProvider`, backed by a `GET /auth/me` query. `ProtectedRoute` gates any route behind a session; `AdminRoute` additionally requires `user.isAdmin`. A 401 from any other request triggers `POST /auth/refresh` once inside `api/client.ts`; if that also fails, the cached session is cleared and the guards redirect to login.

### Internationalization

All user-facing copy goes through `react-i18next`'s `useTranslation()` — no hardcoded strings in components. Translations live in `src/i18n/locales/{en,es}.json`, one flat-ish object keyed by screen (`login.*`, `products.*`, `toasts.*`, ...). To add a string: add the key to **both** files, then `t("namespace.key")` (or `t("namespace.key", { value })` for interpolated values, e.g. `home.greeting` → `"Hi, {{name}}"`).

To add a language: drop a new `locales/<code>.json` with the same keys, register it in `src/i18n/index.ts`'s `resources` and `SUPPORTED_LANGUAGES`, and it shows up in `LanguageSwitcher` automatically.

## Requirements

- Node.js 20+
- The [API](https://github.com/Juanmgrado/management-production-y-stock-API) running somewhere reachable (local or deployed)

## Getting Started

```bash
npm install
cp .env.example .env   # point VITE_API_URL at your API
npm run dev
```

### Environment variables

| Variable       | Description                                      |
| -------------- | ------------------------------------------------- |
| `VITE_API_URL` | Base URL of the API, including the `/api` prefix. |

## Scripts

```bash
npm run dev         # start the Vite dev server
npm run build        # type-check (tsc -b) and build for production
npm run lint          # eslint
npm test              # run the test suite once
npm run test:watch   # run tests in watch mode
npm run preview       # preview the production build locally
```

A GitHub Actions workflow runs lint, build and the test suite on every push/PR to `main`/`develop`.

## Deployment

Deployed as a Render Static Site via `render.yaml` (Blueprint): `npm ci && npm run build`, publishes `./dist`.

Two rewrite rules, evaluated in order:
1. `/api/*` → the deployed API's `/api/*` (a reverse proxy). `VITE_API_URL` is `/api` (relative), so every request the app makes is same-origin from the browser's point of view — Render's edge does the cross-service hop server-side. This matters for auth: the API's cookies are `SameSite=None`, which Safari/iOS blocks for genuinely cross-site requests (login would silently "succeed" but the cookie never lands, so you never get redirected past the login screen). Proxying through the same origin sidesteps that entirely.
2. `/*` → `/index.html`, the usual SPA fallback so client-side routes don't 404 on refresh.

Since requests now go through this site's own origin, the API's `CORS_ORIGIN` no longer needs this site's URL for the deployed app to work — it's still useful for local dev against the deployed API (`http://localhost:5173`) or if something bypasses the proxy and hits the API directly.

## Roles

| Area                        | Regular user | Admin |
| ---------------------------- | :----------: | :---: |
| View products, filter, sort  | ✅ | ✅ |
| Register stock movements     | ✅ | ✅ |
| View movement history        | ✅ | ✅ |
| Create/edit/deactivate products | ❌ | ✅ |
| Inventory adjustments         | ❌ | ✅ |
| User management               | ❌ | ✅ |
| Change own password / view own account | ✅ | ✅ |

Admins can't deactivate their own account or remove their own admin role from the Users screen — the API rejects it too.

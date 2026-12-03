# Production & Stock Management — Client

React/TypeScript frontend for the [Production & Stock Management API](https://github.com/Juanmgrado/management-production-y-stock-API). Cookie-based auth, role-aware UI (admin vs. regular user), product catalog with stock movements and inventory adjustments, and user management.

## Features

- 🔐 **Auth**: login with a "remember session" toggle, automatic token refresh on 401, logout, change-password screen.
- 👥 **Roles**: admin-only screens (Usuarios, Ajustes) and controls (product create/edit/delete) are hidden and route-guarded for non-admins; self-lockout is prevented in the UI (mirrors the API's own guard).
- 📦 **Products**: filters (stock range, status, sort), pagination, create/edit/deactivate, color-coded stock badge (out / low / healthy).
- 🔄 **Stock movements**: register IN/OUT movements per product and browse the full history with filters.
- 🧮 **Inventory adjustments** (admin): correct a product's stock to a counted value, with reason/note and a history view.
- 🧑‍💼 **User management** (admin): create, edit, deactivate/reactivate, filter, paginate.
- 🖥️ **Dashboard**: active products, low-stock count, movements registered, active users (admin).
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

## Deployment

Deployed as a Render Static Site via `render.yaml` (Blueprint): `npm ci && npm run build`, publishes `./dist`, with a SPA rewrite (`/*` → `/index.html`) so client-side routes don't 404 on refresh. `VITE_API_URL` is baked in at build time from the blueprint's `envVars`.

Once deployed, add this site's URL to the API's `CORS_ORIGIN` env var on Render (comma-separated) — otherwise the browser blocks the cookie-based requests.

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

Admins can't deactivate their own account or remove their own admin role from the Usuarios screen — the API rejects it too.

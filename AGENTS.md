# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express application with a browser frontend and JSON-backed persistence.

- `server.js` starts the Express app and serves printable invoices.
- `routes/` contains API handlers for products, orders, customers, and reports.
- `lib/` contains business logic for pricing, tax, coupons, inventory, orders, invoices, reports, ledger operations, and storage.
- `public/` contains the UI: `index.html`, `js/app.js`, and `css/style.css`.
- `config.js` holds shop settings, tax slabs, inventory defaults, and coupon configuration.
- `docs/` contains project documentation assets; `data/db.json` stores local products, customers, orders, settlements, and audit data.

Keep route-specific HTTP behavior in `routes/` and reusable domain logic in `lib/`.

## Build, Test, and Development Commands

- `npm install` installs dependencies from `package-lock.json`.
- `npm start` runs `node server.js`; open `http://localhost:3000` (or use the `PORT` environment variable).
- `npm test` is currently a placeholder and exits with an error because no automated test suite is defined.

Use targeted API checks or browser verification against a running server. Back up `data/db.json`, or use a temporary project copy, before testing operations that create orders, cancel orders, or settle customers.

## Coding Style & Naming Conventions

Use two-space indentation and semicolons, matching the existing JavaScript. Prefer `camelCase` for variables and functions, `PascalCase` for constructors or classes, and lowercase descriptive filenames; use hyphens for multi-word route concepts such as `gst-reconciliation`. Keep API paths under `/api` and use clear REST-style verbs and resource names.

## Testing Guidelines

There is no configured framework or coverage threshold. When changing behavior, manually exercise the affected endpoint or UI flow and record the command and result. For example, verify `GET /api/products` after a route change and inspect invoice output after invoice logic changes.

## Commit & Pull Request Guidelines

This checkout does not include Git history, so no repository-specific commit convention can be confirmed. Use short, imperative messages such as `Fix order cancellation inventory update`. Pull requests should explain the behavior changed, identify affected routes or UI areas, include manual verification steps, and attach screenshots for visible frontend changes. Do not include `data/db.json` changes, secrets, or `node_modules`.

## Security & Configuration Tips

Treat `data/db.json` as local application data. Review diffs for accidental customer or order data changes before sharing work. Keep environment-specific ports and sensitive configuration out of committed source, and validate request data before writing to the store.

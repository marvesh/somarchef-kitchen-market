# Backend handoff

The storefront now reads its public product catalog from `GET /products`. Customer sign-in, carts,
checkout, and admin order management remain disabled until these backend gaps are addressed:

- `POST /auth/login` accepts only an email and issues a bearer token without proving ownership of
  that address. Add email-code verification before issuing customer tokens. Codes should be
  short-lived, single-use, rate-limited, and bound to the requested email.
- `POST /users/` is public and creates accounts for arbitrary supplied email addresses. Restrict
  account creation to verified identities (or remove the public creation flow); do not let an
  unverified email obtain a customer account or token.
- The frontend currently has no backend profile endpoint or admin order-status update endpoint.
  Add owner-protected endpoints if those account and dashboard features are to return.
- To support guest checkout instead of requiring verified accounts, add an unauthenticated guest
  order endpoint that accepts product IDs and quantities, validates current prices and stock on the
  server in a transaction, and stores receipts privately. Do not trust client-supplied prices or
  user IDs, and keep order/receipt reads restricted to the owner.

The deployed `GET /products` endpoint currently returns an empty list; populate the backend catalog
for products to appear in the storefront.

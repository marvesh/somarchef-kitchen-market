# Somarchef Kitchen Market

It is a simple kitchen ware business called Somarchef. please kindly build an e-commerce but without paying through the application. It will have an admin dashboard where the owner can upload products in stock that will Have the following features
Overview

Products: description, prices, pictures

Orders

Inventory
I have added the logo.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/7ef2ae54-8d35-4d28-968c-76271b76a0b0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Backend integration status

The storefront catalog and admin product/inventory tools use the Somarchef API. Configure
`VITE_BACKEND_API_URL` for browser requests and `BACKEND_API_URL` for server-rendered catalog
requests; both default to the deployed Somarchef API. The live catalog currently returns no
products.

Admin sign-in uses the API's password login, and the admin token is kept in the current browser
tab. Customer sign-in, cart, checkout, and order management remain paused until secure customer
verification and order-management endpoints are available. See [BACKEND_HANDOFF.md](./BACKEND_HANDOFF.md).

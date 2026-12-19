import { createServerFn } from "@tanstack/react-start";
import { fetchBackendProducts } from "./backend-products";

export const getPublicProducts = createServerFn({ method: "GET" }).handler(async () => {
  const apiUrl =
    process.env["BACKEND_API_URL"] ||
    process.env["VITE_BACKEND_API_URL"] ||
    "https://somarchef-backend.vercel.app";
  return fetchBackendProducts(apiUrl);
});

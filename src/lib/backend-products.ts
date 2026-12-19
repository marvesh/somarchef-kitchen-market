import { z } from "zod";
import type { Product } from "./store";

const pageSize = 100;

export const BACKEND_API_URL = (
  import.meta.env["VITE_BACKEND_API_URL"] || "https://somarchef-backend.vercel.app"
).replace(/\/+$/, "");

export const backendProductSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  description: z.string().nullable().optional(),
  price: z.number().finite(),
  stock_quantity: z.number().int().nonnegative(),
  category: z.string().nullable().optional(),
  image_url: z.string().nullable().optional(),
  created_at: z.string(),
});

export const backendProductListSchema = z.array(backendProductSchema);
export type BackendProduct = z.infer<typeof backendProductSchema>;

export function mapBackendProduct(row: BackendProduct): Product {
  const imageUrl = row.image_url ?? null;
  const category = row.category?.trim();

  return {
    id: String(row.id),
    name: row.name,
    description: row.description ?? "",
    price: row.price,
    stock_quantity: row.stock_quantity,
    category: category
      ? category.charAt(0).toUpperCase() + category.slice(1).toLowerCase()
      : "Cookware",
    image_url: imageUrl,
    resolved_image_url: imageUrl,
    is_sample: false,
    created_at: row.created_at,
  };
}

export async function fetchBackendProducts(
  baseUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<Product[]> {
  const rows: BackendProduct[] = [];
  let skip = 0;

  while (true) {
    const url = new URL("/products", baseUrl);
    url.searchParams.set("skip", String(skip));
    url.searchParams.set("limit", String(pageSize));

    const response = await fetchImpl(url, { headers: { Accept: "application/json" } });
    if (!response.ok) {
      throw new Error(
        `Could not load products from the catalog service (HTTP ${response.status}).`,
      );
    }

    const result = backendProductListSchema.safeParse(await response.json());
    if (!result.success) {
      throw new Error("The catalog service returned invalid product data.");
    }

    rows.push(...result.data);
    if (result.data.length < pageSize) break;
    skip += result.data.length;
  }

  return rows.map(mapBackendProduct);
}

import { z } from "zod";
import { BACKEND_API_URL, backendProductSchema, fetchBackendProducts } from "./backend-products";
import type { Product } from "./store";

const adminTokenSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.string(),
});

const backendUserSchema = z.object({
  id: z.number().int().positive(),
  email: z.string().email(),
  role: z.string(),
  created_at: z.string().nullable().optional(),
});

const backendUserListSchema = z.array(backendUserSchema);
const mutationResponseSchema = z.object({ message: z.string() });
const apiErrorSchema = z.object({ detail: z.unknown() });

export interface AdminSession {
  accessToken: string;
  email: string;
}

export interface AdminProductInput {
  id?: string;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  category: string;
}

type RequestOptions = {
  accessToken?: string;
  method?: string;
  jsonBody?: unknown;
  formData?: FormData;
};

const sessionTokenKey = "somarchef-admin-token";
const sessionEmailKey = "somarchef-admin-email";

function apiErrorMessage(payload: unknown, status: number): string {
  const parsed = apiErrorSchema.safeParse(payload);
  if (!parsed.success) return `Backend request failed (HTTP ${status}).`;

  if (typeof parsed.data.detail === "string") return parsed.data.detail;
  if (Array.isArray(parsed.data.detail)) {
    const messages = parsed.data.detail.flatMap((item) => {
      const detail = z.object({ msg: z.string() }).safeParse(item);
      return detail.success ? [detail.data.msg] : [];
    });
    if (messages.length) return messages.join(" ");
  }

  return `Backend request failed (HTTP ${status}).`;
}

async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  options: RequestOptions = {},
): Promise<T> {
  const headers = new Headers({ Accept: "application/json" });
  if (options.accessToken) headers.set("Authorization", `Bearer ${options.accessToken}`);

  let body: BodyInit | undefined;
  if (options.formData) {
    body = options.formData;
  } else if (options.jsonBody !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.jsonBody);
  }

  const requestOptions: RequestInit = {
    method: options.method ?? "GET",
    headers,
  };
  if (body !== undefined) requestOptions.body = body;

  const response = await fetch(`${BACKEND_API_URL}${path}`, requestOptions);

  if (!response.ok) {
    const payload: unknown = response.headers.get("content-type")?.includes("application/json")
      ? await response.json()
      : null;
    throw new Error(apiErrorMessage(payload, response.status));
  }

  if (response.status === 204) {
    const emptyResult = schema.safeParse(null);
    if (!emptyResult.success) throw new Error("Backend returned an unexpected empty response.");
    return emptyResult.data;
  }

  const payload: unknown = await response.json();
  const result = schema.safeParse(payload);
  if (!result.success) throw new Error("Backend returned an unexpected response.");
  return result.data;
}

export async function loginAdmin(email: string, password: string): Promise<string> {
  const result = await request("/auth/login-admin", adminTokenSchema, {
    method: "POST",
    jsonBody: { email, password },
  });
  return result.access_token;
}

export function saveAdminSession(session: AdminSession): void {
  sessionStorage.setItem(sessionTokenKey, session.accessToken);
  sessionStorage.setItem(sessionEmailKey, session.email);
}

export function readAdminSession(): AdminSession | null {
  if (typeof window === "undefined") return null;

  const accessToken = sessionStorage.getItem(sessionTokenKey);
  const email = sessionStorage.getItem(sessionEmailKey);
  return accessToken && email ? { accessToken, email } : null;
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(sessionTokenKey);
  sessionStorage.removeItem(sessionEmailKey);
}

export async function getAdminDashboardData(accessToken: string): Promise<{
  products: Product[];
  customers: z.infer<typeof backendUserListSchema>;
}> {
  const [products, customers] = await Promise.all([
    fetchBackendProducts(BACKEND_API_URL),
    request("/users/", backendUserListSchema, { accessToken }),
  ]);
  return { products, customers };
}

export async function upsertBackendProduct(
  accessToken: string,
  input: AdminProductInput,
  image: File | null,
): Promise<void> {
  const formData = new FormData();
  formData.set("name", input.name.trim());
  formData.set("description", input.description.trim());
  formData.set("category", input.category.trim());
  formData.set("price", String(input.price));
  formData.set("stock_quantity", String(input.stock_quantity));
  if (image) formData.set("image", image, image.name);

  const path = input.id ? `/products/${encodeURIComponent(input.id)}` : "/products";
  await request(path, backendProductSchema, {
    accessToken,
    method: input.id ? "PATCH" : "POST",
    formData,
  });
}

export async function deleteBackendProduct(accessToken: string, id: string): Promise<void> {
  await request(`/products/${encodeURIComponent(id)}`, mutationResponseSchema, {
    accessToken,
    method: "DELETE",
  });
}

export async function updateBackendProductStock(
  accessToken: string,
  id: string,
  stockQuantity: number,
): Promise<void> {
  const formData = new FormData();
  formData.set("stock_quantity", String(stockQuantity));
  await request(`/products/${encodeURIComponent(id)}`, backendProductSchema, {
    accessToken,
    method: "PATCH",
    formData,
  });
}

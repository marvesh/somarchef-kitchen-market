import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { apiProductSchema, apiOrderSchema, apiUserSchema, apiCartSchema, bankSchema, backendId, mapProduct, mapOrder, mediaUrl, cartChanges } from "./backend-contract";
import { checkoutSchema, decodeReceipt, receiptSchema } from "./checkout-rules";
import { canAddProduct } from "./catalog-rules";

export const getPublicProducts = createServerFn({ method: "GET" }).handler(async () => {
  const { backendRequest } = await import("./backend.server");
  return z.array(apiProductSchema).parse(await backendRequest("/products?skip=0&limit=100")).map(mapProduct);
});
export type SubmitOrderInput = z.infer<typeof checkoutSchema>;
export const submitOrderRequest = createServerFn({ method: "POST" }).inputValidator((input: SubmitOrderInput) => checkoutSchema.parse(input)).handler(async ({ data }) => {
  const { backendRequest, requireBackendSession } = await import("./backend.server");
  const { token } = await requireBackendSession();
  const bytes = decodeReceipt(data.receipt);
  const products = z.array(apiProductSchema).parse(await backendRequest("/products?skip=0&limit=100"));
  for (const item of data.items) { const product = products.find(p => String(p.id) === item.product_id); if (!product || item.quantity > product.stock_quantity) throw new Error("An item is unavailable or exceeds current stock. Update your cart."); }
  const current = z.array(apiCartSchema).parse(await backendRequest("/cart", {}, token));
  const changes = cartChanges(current, data.items);
  for (const id of changes.remove) await backendRequest(`/cart/${id}`, { method: "DELETE" }, token);
  for (const item of changes.update) await backendRequest(`/cart/${item.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quantity: item.quantity }) }, token);
  for (const item of changes.add) await backendRequest("/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(item) }, token);
  const finalCart = z.array(apiCartSchema).parse(await backendRequest("/cart", {}, token));
  const remaining = cartChanges(finalCart, data.items);
  if (remaining.remove.length || remaining.update.length || remaining.add.length) throw new Error("Your backend cart changed. Please review your cart and try again.");
  const form = new FormData();
  for (const [key, value] of Object.entries({ full_name: data.customer_name, email: data.customer_email, phone_number: data.customer_phone, delivery_address: data.delivery_address, city: data.delivery_city, state: data.delivery_state, delivery_instructions: data.notes, payment_method: data.payment_method, payment_reference: data.payment_reference })) form.set(key, value);
  form.set("receipt", new Blob([new Uint8Array(bytes)], { type: data.receipt.mime }), data.receipt.name);
  const order = apiOrderSchema.parse(await backendRequest("/order-request", { method: "POST", body: form }, token));
  return { orderId: String(order.id), totalAmount: order.total_amount, createdAt: order.created_at };
});
export const checkOwnerAccess = createServerFn({ method: "GET" }).handler(async () => {
  const { requireBackendSession, backendRequest } = await import("./backend.server");
  const session = await requireBackendSession();
  if (!session.admin) return { isOwner: false, email: session.email };
  await backendRequest("/order-request/admin/all", {}, session.token);
  return { isOwner: true, email: session.email };
});
export const getAdminDashboardData = createServerFn({ method: "GET" }).handler(async () => {
  const { requireBackendSession, backendRequest } = await import("./backend.server");
  const { token } = await requireBackendSession(true);
  const [rawProducts, rawOrders, rawUsers] = await Promise.all([backendRequest("/products?skip=0&limit=100"), backendRequest("/order-request/admin/all", {}, token), backendRequest("/users/", {}, token)]);
  const orders = z.array(apiOrderSchema).parse(rawOrders).map(mapOrder).sort((a,b) => b.created_at.localeCompare(a.created_at));
  const customers = z.array(apiUserSchema).parse(rawUsers).filter(u => u.role !== "admin").map(user => { const latest = orders.find(o => o.customer_email.toLowerCase() === user.email.toLowerCase()); return { id: String(user.id), email: user.email, display_name: latest?.customer_name ?? "", phone: latest?.customer_phone ?? "" }; });
  return { products: z.array(apiProductSchema).parse(rawProducts).map(mapProduct), orders, customers };
});
const productInput = z.object({ id: backendId.optional(), name: z.string().trim().min(1).max(200), description: z.string().max(5000), price: z.number().finite().nonnegative(), stock_quantity: z.number().int().nonnegative(), category: z.string().trim().max(100), image: receiptSchema.optional() });
export const upsertProduct = createServerFn({ method: "POST" }).inputValidator((input: unknown) => productInput.parse(input)).handler(async ({ data }) => {
  const { requireBackendSession, backendRequest } = await import("./backend.server"); const { token } = await requireBackendSession(true);
  if (!data.id) { const products = z.array(apiProductSchema).parse(await backendRequest("/products?skip=0&limit=30")); if (!canAddProduct(products.length)) throw new Error("The catalog is limited to 30 products. Remove one before adding another."); }
  const form = new FormData(); for (const key of ["name", "description", "price", "stock_quantity", "category"] as const) form.set(key, String(data[key]));
  if (data.image) { if (!data.image.mime.startsWith("image/")) throw new Error("Choose a product image."); const bytes = decodeReceipt(data.image); form.set("image", new Blob([new Uint8Array(bytes)], { type: data.image.mime }), data.image.name); }
  await backendRequest(data.id ? `/products/${data.id}` : "/products", { method: data.id ? "PATCH" : "POST", body: form }, token); return { ok: true };
});
export const deleteProduct = createServerFn({ method: "POST" }).inputValidator((input: unknown) => z.object({ id: backendId }).parse(input)).handler(async ({ data }) => {
  const { requireBackendSession, backendRequest } = await import("./backend.server"); const { token } = await requireBackendSession(true); await backendRequest(`/products/${data.id}`, { method: "DELETE" }, token); return { ok: true };
});
export const updateProductStock = createServerFn({ method: "POST" }).inputValidator((input: unknown) => z.object({ id: backendId, stock_quantity: z.number().int().nonnegative() }).parse(input)).handler(async ({ data }) => {
  const { requireBackendSession, backendRequest } = await import("./backend.server"); const { token } = await requireBackendSession(true); const form = new FormData(); form.set("stock_quantity", String(data.stock_quantity)); await backendRequest(`/products/${data.id}`, { method: "PATCH", body: form }, token); return { ok: true };
});
export const getOrderReceipt = createServerFn({ method: "POST" }).inputValidator((input: unknown) => z.object({ orderId: backendId }).parse(input)).handler(async ({ data }) => {
  const { requireBackendSession, backendRequest } = await import("./backend.server"); const { token } = await requireBackendSession(true);
  const order = apiOrderSchema.parse(await backendRequest(`/order-request/${data.orderId}`, {}, token));
  const url = mediaUrl(order.receipt_url); if (!url) throw new Error("The backend has not provided a receipt link for this order."); return { url };
});
export const getMyOrders = createServerFn({ method: "GET" }).handler(async () => {
  const { requireBackendSession, backendRequest } = await import("./backend.server"); const { token } = await requireBackendSession(); return z.array(apiOrderSchema).parse(await backendRequest("/order-request", {}, token)).map(mapOrder).sort((a,b) => b.created_at.localeCompare(a.created_at));
});
export const getBankDetails = createServerFn({ method: "GET" }).handler(async () => {
  const { backendRequest } = await import("./backend.server"); return z.array(bankSchema).parse(await backendRequest("/bank-details"));
});
export const saveBankDetails = createServerFn({ method: "POST" }).inputValidator((input: unknown) => z.object({ id: backendId.optional(), bank_name: z.string().trim().min(2).max(100), account_name: z.string().trim().min(2).max(150), account_number: z.string().regex(/^\d{6,20}$/, "Use 6–20 digits for the account number.") }).parse(input)).handler(async ({ data }) => {
  const { requireBackendSession, backendRequest } = await import("./backend.server"); const { token } = await requireBackendSession(true); const { id, ...body } = data; await backendRequest(id ? `/bank-details/${id}` : "/bank-details", { method: id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, token); return { ok: true };
});

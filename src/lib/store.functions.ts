import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import type { OrderStatus, OrderWithItems, Product } from "./store";
import { canAddProduct } from "./catalog-rules";
import { checkoutSchema, decodeReceipt } from "./checkout-rules";
import { z } from "zod";

function createPublicServerSupabase() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Missing database configuration.");
  const isOpaque = key.startsWith("sb_publishable_") || key.startsWith("sb_secret_");
  return createClient<Database>(url, key, {
    global: {
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        if (init?.headers) {
          new Headers(init.headers).forEach((v, k) => headers.set(k, v));
        }
        if (isOpaque && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

async function resolveProductImages(
  rows: Database["public"]["Tables"]["products"]["Row"][],
): Promise<Product[]> {
  const storagePaths = rows
    .map((r) => r.image_url)
    .filter((u): u is string => Boolean(u && u.startsWith("storage:")))
    .map((u) => u.slice("storage:".length));

  const signedMap = new Map<string, string>();
  if (storagePaths.length > 0) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.storage
      .from("product-images")
      .createSignedUrls(storagePaths, 3600);
    const publicBase = (process.env["VITE_SUPABASE_URL"] || "").replace(/\/+$/, "");
    const serverBase = (process.env["SUPABASE_URL"] || "").replace(/\/+$/, "");
    for (const entry of data ?? []) {
      if (entry.path && entry.signedUrl) {
        const browserUrl =
          publicBase && serverBase && entry.signedUrl.startsWith(serverBase)
            ? publicBase + entry.signedUrl.slice(serverBase.length)
            : entry.signedUrl;
        signedMap.set(`storage:${entry.path}`, browserUrl);
      }
    }
  }

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    price: Number(r.price),
    stock_quantity: r.stock_quantity,
    category: r.category,
    image_url: r.image_url,
    resolved_image_url:
      r.image_url && r.image_url.startsWith("storage:")
        ? (signedMap.get(r.image_url) ?? null)
        : r.image_url,
    is_sample: r.is_sample,
    created_at: r.created_at,
  }));
}

export const getPublicProducts = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicServerSupabase();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return resolveProductImages(data ?? []);
});

export type SubmitOrderInput = z.infer<typeof checkoutSchema>;

export const submitOrderRequest = createServerFn({ method: "POST" })
  .inputValidator((input: SubmitOrderInput) => checkoutSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const receiptBytes = decodeReceipt(data.receipt);
    const ids = data.items.map((i) => i.product_id);
    const { data: products, error: prodError } = await supabaseAdmin
      .from("products")
      .select("id, name, price, stock_quantity")
      .in("id", ids);
    if (prodError) throw new Error(prodError.message);

    const productMap = new Map((products ?? []).map((p) => [p.id, p]));
    let total = 0;
    const lineItems: {
      product_id: string;
      product_name: string;
      unit_price: number;
      quantity: number;
    }[] = [];

    for (const item of data.items) {
      const prod = productMap.get(item.product_id);
      if (!prod) throw new Error("One of the selected items is no longer available.");
      if (item.quantity > prod.stock_quantity) {
        throw new Error(`Only ${prod.stock_quantity} left in stock for ${prod.name}.`);
      }
      const unitPrice = Number(prod.price);
      total += unitPrice * item.quantity;
      lineItems.push({
        product_id: prod.id,
        product_name: prod.name,
        unit_price: unitPrice,
        quantity: item.quantity,
      });
    }

    const orderId = crypto.randomUUID();
    const extension = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "application/pdf": "pdf" }[data.receipt.mime];
    const receiptPath = `${orderId}/receipt.${extension}`;
    const { error: uploadError } = await supabaseAdmin.storage.from("order-receipts").upload(receiptPath, receiptBytes, { contentType: data.receipt.mime, upsert: false });
    if (uploadError) throw new Error("Could not save your receipt. Please try again.");
    let orderCreated = false;
    try {
      const { data: order, error: orderError } = await supabaseAdmin.from("orders").insert({
        id: orderId,
        customer_name: data.customer_name,
        customer_email: data.customer_email,
        customer_phone: data.customer_phone,
        delivery_address: data.delivery_address,
        delivery_city: data.delivery_city,
        delivery_state: data.delivery_state,
        payment_method: data.payment_method,
        payment_reference: data.payment_reference,
        receipt_path: receiptPath,
        notes: data.notes,
        total_amount: Number(total.toFixed(2)),
        status: "pending",
      }).select("id, total_amount, created_at").single();
      if (orderError || !order) throw new Error(orderError?.message ?? "Could not create order.");
      orderCreated = true;
      const { error: itemsError } = await supabaseAdmin.from("order_items").insert(lineItems.map(li => ({ ...li, order_id: order.id })));
      if (itemsError) throw new Error(itemsError.message);
      return { orderId: order.id, totalAmount: Number(order.total_amount), createdAt: order.created_at };
    } catch (error) {
      if (orderCreated) await supabaseAdmin.from("orders").delete().eq("id", orderId);
      await supabaseAdmin.storage.from("order-receipts").remove([receiptPath]);
      throw error;
    }
  });

export const checkOwnerAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (error) throw new Error(error.message);
    const email = typeof context.claims["email"] === "string" ? context.claims["email"] : null;
    return { isOwner: Boolean(data), email };
  });

export const getAdminDashboardData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: roleRow } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRow) throw new Error("Forbidden: Owner access required.");

    const [prodRes, ordersRes] = await Promise.all([
      context.supabase.from("products").select("*").order("created_at", { ascending: false }),
      context.supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false }),
    ]);
    if (prodRes.error) throw new Error(prodRes.error.message);
    if (ordersRes.error) throw new Error(ordersRes.error.message);

    const products = await resolveProductImages(prodRes.data ?? []);
    const orders: OrderWithItems[] = (ordersRes.data ?? []).map((o) => ({
      id: o.id,
      customer_name: o.customer_name,
      customer_email: o.customer_email,
      customer_phone: o.customer_phone,
      delivery_address: o.delivery_address,
      notes: o.notes,
      receipt_path: o.receipt_path,
      payment_method: o.payment_method,
      payment_reference: o.payment_reference,
      delivery_city: o.delivery_city,
      delivery_state: o.delivery_state,
      status: o.status as OrderStatus,
      total_amount: Number(o.total_amount),
      created_at: o.created_at,
      order_items: (o.order_items ?? []).map((item) => ({
        id: item.id,
        order_id: item.order_id,
        product_id: item.product_id,
        product_name: item.product_name,
        unit_price: Number(item.unit_price),
        quantity: item.quantity,
      })),
    }));

    const { data: profiles, error: profileError } = await context.supabase.from("profiles").select("id, display_name, phone").order("created_at", { ascending: false });
    if (profileError) throw new Error(profileError.message);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const customers = await Promise.all((profiles ?? []).map(async profile => {
      const { data: authData } = await supabaseAdmin.auth.admin.getUserById(profile.id);
      return { ...profile, email: authData.user?.email ?? "" };
    }));
    return { products, orders, customers };
  });

interface UpsertProductInput {
  id?: string;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  category: string;
  image_url: string | null;
}

export const upsertProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: UpsertProductInput) => {
    if (!input.name?.trim()) throw new Error("Product name is required.");
    if (typeof input.price !== "number" || Number.isNaN(input.price) || input.price < 0) {
      throw new Error("Price must be 0 or greater.");
    }
    if (
      typeof input.stock_quantity !== "number" ||
      !Number.isInteger(input.stock_quantity) ||
      input.stock_quantity < 0
    ) {
      throw new Error("Stock quantity must be a whole number (0 or more).");
    }
    return input;
  })
  .handler(async ({ context, data }) => {
    const payload = {
      name: data.name.trim(),
      description: (data.description ?? "").trim(),
      price: Number(data.price.toFixed(2)),
      stock_quantity: data.stock_quantity,
      category: data.category.trim() || "Cookware",
      image_url: data.image_url,
      is_sample: false,
      updated_at: new Date().toISOString(),
    };
    if (data.id) {
      const { error } = await context.supabase
        .from("products")
        .update(payload)
        .eq("id", data.id);
      if (error) throw new Error(error.message);
    } else {
      const { count, error: countError } = await context.supabase.from("products").select("id", { count: "exact", head: true });
      if (countError) throw new Error(countError.message);
      if (count === null || !canAddProduct(count)) throw new Error("The catalog is limited to 30 products. Remove one before adding another.");
      const { error } = await context.supabase.from("products").insert(payload);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => {
    if (!input.id) throw new Error("Missing product id.");
    return input;
  })
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateProductStock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; stock_quantity: number }) => {
    if (!input.id) throw new Error("Missing product id.");
    if (!Number.isInteger(input.stock_quantity) || input.stock_quantity < 0) {
      throw new Error("Stock must be 0 or greater.");
    }
    return input;
  })
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("products")
      .update({ stock_quantity: data.stock_quantity, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; status: OrderStatus }) => {
    const allowed: OrderStatus[] = ["pending", "confirmed", "fulfilled", "cancelled"];
    if (!input.id || !allowed.includes(input.status)) throw new Error("Invalid order status.");
    return input;
  })
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("orders")
      .update({ status: data.status, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getOrderReceipt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { orderId: string }) => z.object({ orderId: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    // RLS on orders authorizes the admin before any receipt URL is created.
    const { data: order, error } = await context.supabase.from("orders").select("receipt_path").eq("id", data.orderId).single();
    if (error || !order?.receipt_path) throw new Error("Receipt unavailable or access denied.");
    const { data: signed, error: signedError } = await context.supabase.storage.from("order-receipts").createSignedUrl(order.receipt_path, 300);
    if (signedError || !signed) throw new Error("Could not open this receipt.");
    const serverBase = (process.env["SUPABASE_URL"] || "").replace(/\/+$/, "");
    const browserBase = (process.env["VITE_SUPABASE_URL"] || "").replace(/\/+$/, "");
    return { url: serverBase && browserBase && signed.signedUrl.startsWith(serverBase) ? browserBase + signed.signedUrl.slice(serverBase.length) : signed.signedUrl };
  });

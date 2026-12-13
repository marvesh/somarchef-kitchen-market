import { z } from "zod";

export const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;
export const RECEIPT_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;
export const PAYMENT_METHODS = ["Bank transfer", "Zelle", "Cash App"] as const;
export const receiptSchema = z.object({
  name: z.string().trim().min(1).max(160),
  mime: z.enum(RECEIPT_TYPES),
  base64: z.string().min(1, "Attach a payment receipt before submitting your order.").max(Math.ceil(MAX_RECEIPT_BYTES / 3) * 4).regex(/^[A-Za-z0-9+/]+={0,2}$/, "Invalid receipt file."),
});
export const checkoutDetailsSchema = z.object({
  customer_name: z.string().trim().min(1, "Enter your full name.").max(120),
  customer_email: z.string().trim().email("Enter a valid email.").max(254),
  customer_phone: z.string().trim().min(5, "Enter your phone number.").max(40),
  delivery_address: z.string().trim().min(1, "Enter your delivery address.").max(500),
  delivery_city: z.string().trim().min(1, "Enter your city.").max(100),
  delivery_state: z.string().trim().min(1, "Enter your state or region.").max(100),
  payment_method: z.enum(PAYMENT_METHODS),
  payment_reference: z.string().trim().max(160).default(""),
  notes: z.string().trim().max(1000).default(""),
  payment_confirmed: z.literal(true, { error: "Confirm that you have made the payment." }),
});
export const checkoutSchema = checkoutDetailsSchema.extend({
  receipt: receiptSchema,
  items: z.array(z.object({ product_id: z.string().regex(/^[1-9]\d*$/, "Invalid product ID."), quantity: z.number().int().positive().max(10000) })).min(1, "Your cart is empty.").max(30),
}).superRefine((data, ctx) => {
  if (new Set(data.items.map(item => item.product_id)).size !== data.items.length) ctx.addIssue({ code: "custom", message: "Each product must appear only once in the order.", path: ["items"] });
});

export function validateReceiptFile(file: { type: string; size: number }): string | null {
  if (!RECEIPT_TYPES.some(type => type === file.type)) return "Use a JPG, PNG, WebP image, or PDF receipt.";
  if (file.size === 0 || file.size > MAX_RECEIPT_BYTES) return "Your receipt must be between 1 byte and 5 MB.";
  return null;
}

export function decodeReceipt(receipt: z.infer<typeof receiptSchema>): Uint8Array {
  const parsed = receiptSchema.parse(receipt);
  const binary = atob(parsed.base64);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  const error = validateReceiptFile({ type: parsed.mime, size: bytes.length });
  if (error) throw new Error(error);
  const prefix = (...values: number[]) => values.every((v, i) => bytes[i] === v);
  const valid = parsed.mime === "image/png" ? prefix(137, 80, 78, 71, 13, 10, 26, 10)
    : parsed.mime === "image/jpeg" ? prefix(255, 216, 255)
    : parsed.mime === "application/pdf" ? prefix(37, 80, 68, 70, 45)
    : prefix(82, 73, 70, 70) && [87, 69, 66, 80].every((v, i) => bytes[i + 8] === v);
  if (!valid) throw new Error("The receipt contents do not match the selected file type.");
  return bytes;
}
import { describe, expect, it } from "vitest";
import { checkoutSchema, decodeReceipt, validateReceiptFile, MAX_RECEIPT_BYTES } from "@/lib/checkout-rules";
const receipt = { name: "receipt.png", mime: "image/png" as const, base64: "iVBORw0KGgo=" };
const order = { customer_name: "Test Customer", customer_email: "customer@example.com", customer_phone: "+2348001234567", delivery_address: "10 Test Street", delivery_city: "Lagos", delivery_state: "Lagos", payment_method: "Bank transfer", payment_confirmed: true, items: [{ product_id: "80dea63a-a549-47f1-b7c0-13a2e5a19452", quantity: 1 }], receipt };
describe("Receipt checkout", () => {
  it("requires a payment receipt before submission", () => {
    const { receipt: _receipt, ...missing } = order;
    expect(checkoutSchema.safeParse(missing).success).toBe(false);
    expect(checkoutSchema.safeParse(order).success).toBe(true);
  });
  it("requires the customer to confirm external payment", () => {
    expect(checkoutSchema.safeParse({ ...order, payment_confirmed: false }).success).toBe(false);
  });
  it("limits receipts to 5 MB", () => {
    expect(validateReceiptFile({ type: "image/png", size: MAX_RECEIPT_BYTES })).toBeNull();
    expect(validateReceiptFile({ type: "image/png", size: MAX_RECEIPT_BYTES + 1 })).not.toBeNull();
  });
  it("rejects disguised files", () => {
    expect(() => decodeReceipt({ ...receipt, base64: btoa("not an image") })).toThrow();
    expect(decodeReceipt(receipt).length).toBe(8);
  });
});
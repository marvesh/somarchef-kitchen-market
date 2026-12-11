import { useEffect, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy, ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { ShopLayout, useShop } from "@/components/ShopLayout";
import { Button } from "@/components/ui/button";
import { ReceiptUpload } from "@/components/ReceiptUpload";
import { formatPrice } from "@/lib/store";
import {
  emptyPaymentDetails,
  hasPaymentDetails,
  paymentDetailsForCheckout,
  readPaymentDetails,
  type PaymentDetails,
} from "@/lib/payment-details";
import { checkoutDetailsSchema, checkoutSchema, PAYMENT_METHODS } from "@/lib/checkout-rules";
import { submitOrderRequest } from "@/lib/store.functions";
import { getCustomerProfile } from "@/lib/profile.functions";
export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Somarchef" },
      {
        name: "description",
        content:
          "Send your Somarchef order with delivery details and a payment receipt. External payments are reviewed manually.",
      },
      { property: "og:title", content: "Checkout — Somarchef" },
      {
        property: "og:description",
        content: "Your order, delivery details, and securely attached receipt.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Checkout,
});
const initial = {
  customer_name: "",
  customer_email: "",
  customer_phone: "",
  delivery_address: "",
  delivery_city: "",
  delivery_state: "",
  payment_method: "Bank transfer" as (typeof PAYMENT_METHODS)[number],
  payment_reference: "",
  notes: "",
};
function Step({
  number,
  title,
  subtitle,
  children,
}: {
  number: number;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-border pt-7">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm text-primary">
          {number}
        </span>
        <div className="min-w-0">
          <h2 className="text-3xl">{title}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
function Checkout() {
  const { cart, clearCart, openCart, email } = useShop();
  const [details, setDetails] = useState(initial);
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails>({ ...emptyPaymentDetails });
  const [receipt, setReceipt] = useState<File | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{ orderId: string; totalAmount: number } | null>(null);
  const total = cart.reduce((sum, i) => sum + i.quantity * i.product.price, 0);
  const paymentIsDemo = !hasPaymentDetails(paymentDetails);
  useEffect(() => {
    try {
      setPaymentDetails(readPaymentDetails());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load payment details.");
    }
  }, []);
  useEffect(() => {
    if (!email) return;
    let active = true;
    getCustomerProfile()
      .then((profile) => {
        if (active)
          setDetails((prev) => ({
            ...prev,
            customer_name: prev.customer_name || profile.display_name,
            customer_email: prev.customer_email || profile.email,
            customer_phone: prev.customer_phone || profile.phone,
          }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [email]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!receipt) {
      setError("Attach a payment receipt before submitting your order.");
      return;
    }
    const parsed = checkoutDetailsSchema.safeParse({ ...details, payment_confirmed: confirmed });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details.");
      return;
    }
    setSubmitting(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result !== "string") {
            reject(new Error("Could not read your receipt."));
            return;
          }
          resolve(reader.result.split(",")[1] ?? "");
        };
        reader.onerror = () => reject(new Error("Could not read your receipt."));
        reader.readAsDataURL(receipt);
      });
      const input = checkoutSchema.parse({
        ...parsed.data,
        receipt: { name: receipt.name, mime: receipt.type, base64 },
        items: cart.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
      });
      const result = await submitOrderRequest({ data: input });
      setSuccess(result);
      clearCart();
      setReceipt(null);
      toast.success("Order and receipt received.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not submit your order. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }
  const fields = [
    { key: "customer_name", label: "Full name", type: "text", autoComplete: "name", max: 120 },
    { key: "customer_email", label: "Email", type: "email", autoComplete: "email", max: 254 },
    {
      key: "customer_phone",
      label: "Phone / WhatsApp number",
      type: "tel",
      autoComplete: "tel",
      max: 40,
    },
    {
      key: "delivery_address",
      label: "Delivery address",
      type: "text",
      autoComplete: "street-address",
      max: 500,
    },
    { key: "delivery_city", label: "City", type: "text", autoComplete: "address-level2", max: 100 },
    {
      key: "delivery_state",
      label: "State / region",
      type: "text",
      autoComplete: "address-level1",
      max: 100,
    },
  ] as const;
  if (success)
    return (
      <ShopLayout>
        <main className="mx-auto max-w-2xl px-4 py-20 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-primary" />
          <h1 className="mt-6 text-5xl">Order received</h1>
          <p className="mt-5 text-sm text-muted-foreground">
            Your receipt is attached and awaiting manual review. This does not yet confirm payment
            or reserve stock.
          </p>
          <p className="mt-6 text-xs text-muted-foreground">Order reference</p>
          <p className="mt-2 font-mono text-xl text-primary">
            {success.orderId.slice(0, 8).toUpperCase()}
          </p>
          <p className="mt-4">Product total: {formatPrice(success.totalAmount)}</p>
          <p className="mt-5 text-sm text-muted-foreground">
            Our team will contact you directly to confirm payment and delivery.
          </p>
          <Button asChild className="mt-8">
            <Link to="/products">Continue shopping</Link>
          </Button>
        </main>
      </ShopLayout>
    );
  return (
    <ShopLayout>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        <Button asChild variant="link" className="mb-5 px-0">
          <Link to="/products">
            <ArrowLeft />
            Back to products
          </Link>
        </Button>
        <p className="text-xs text-primary">YOUR ORDER</p>
        <h1 className="mt-3 text-5xl sm:text-6xl">Checkout</h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Pay outside the site, add your receipt, and send your details. Every payment is checked by
          our team.
        </p>
        {!cart.length ? (
          <div className="py-16">
            <p className="text-muted-foreground">Your cart is empty.</p>
            <Button asChild className="mt-5">
              <Link to="/products">Browse products</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
            <aside className="order-first min-w-0 rounded-md border border-border bg-card p-5 lg:order-last lg:sticky lg:top-28">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-3xl">Order summary</h2>
                <span className="text-xs text-muted-foreground">
                  {cart.reduce((n, i) => n + i.quantity, 0)} items
                </span>
              </div>
              <ul className="mt-4 divide-y divide-border">
                {cart.map(({ product, quantity }) => (
                  <li
                    key={product.id}
                    className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 py-4"
                  >
                    {product.resolved_image_url ? (
                      <img
                        src={product.resolved_image_url}
                        alt={product.name}
                        className="h-12 w-12 rounded object-cover"
                      />
                    ) : (
                      <span />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs leading-relaxed">
                        {product.name.replace(/^Sample /, "")}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {quantity} × {formatPrice(product.price)}
                      </p>
                    </div>
                    <span className="text-xs">{formatPrice(quantity * product.price)}</span>
                  </li>
                ))}
              </ul>
              <div className="space-y-3 border-t border-border pt-4">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <div className="flex justify-between gap-3 text-xs text-muted-foreground">
                  <span>Delivery</span>
                  <span>Confirmed separately</span>
                </div>
                <div className="flex justify-between border-t border-border pt-4 font-semibold">
                  <span>Product total</span>
                  <span className="text-primary">{formatPrice(total)}</span>
                </div>
              </div>
              <Button variant="link" className="mt-3 px-0" onClick={openCart}>
                Edit your cart
              </Button>
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                Receipt submission is not payment confirmation. Stock and delivery are confirmed by
                our team.
              </p>
            </aside>
            <form onSubmit={submit} className="min-w-0 space-y-9">
              <Step
                number={1}
                title="Make your payment"
                subtitle="Use the payment details provided by Somarchef."
              >
                {paymentIsDemo && (
                  <p
                    role="note"
                    className="mb-5 rounded-md border border-border bg-secondary p-4 text-sm leading-relaxed text-primary"
                  >
                    Demo checkout — these are sample details, not a payment destination. Do not send
                    money to them.
                  </p>
                )}
                <div className="mb-4 flex justify-between border-b border-border pb-4">
                  <span className="text-sm text-muted-foreground">Product amount</span>
                  <span className="text-xl font-semibold text-primary">{formatPrice(total)}</span>
                </div>
                {paymentDetailsForCheckout(paymentDetails).map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase text-muted-foreground">{row.label}</p>
                      <p className="mt-1 break-words text-sm">{row.value}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      title={`Copy ${row.label.toLowerCase()}`}
                      aria-label={`Copy ${row.label.toLowerCase()}`}
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(row.value);
                          toast.success("Copied.");
                        } catch {
                          toast.error("Could not copy.");
                        }
                      }}
                    >
                      <Copy />
                    </Button>
                  </div>
                ))}
              </Step>
              <Step
                number={2}
                title="Your details"
                subtitle="Where to deliver, and how to reach you."
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  {fields.map((f) => (
                    <label
                      key={f.key}
                      className={`block text-sm ${f.key === "delivery_address" ? "sm:col-span-2" : ""}`}
                    >
                      {f.label}
                      <input
                        required
                        type={f.type}
                        autoComplete={f.autoComplete}
                        maxLength={f.max}
                        value={details[f.key]}
                        onChange={(e) =>
                          setDetails((prev) => ({ ...prev, [f.key]: e.target.value }))
                        }
                        className="mt-2 block w-full min-w-0 rounded-md border border-input bg-background px-3 py-3 text-base focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                    </label>
                  ))}
                  <label className="block text-sm">
                    How did you pay?
                    <select
                      value={details.payment_method}
                      onChange={(e) => {
                        const method = PAYMENT_METHODS.find((m) => m === e.target.value);
                        if (method) setDetails((prev) => ({ ...prev, payment_method: method }));
                      }}
                      className="mt-2 block w-full rounded-md border border-input bg-background px-3 py-3 text-base"
                    >
                      {PAYMENT_METHODS.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm">
                    Payment reference <span className="text-muted-foreground">(optional)</span>
                    <input
                      maxLength={160}
                      value={details.payment_reference}
                      onChange={(e) =>
                        setDetails((prev) => ({ ...prev, payment_reference: e.target.value }))
                      }
                      className="mt-2 block w-full rounded-md border border-input bg-background px-3 py-3 text-base"
                    />
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    Delivery notes <span className="text-muted-foreground">(optional)</span>{" "}
                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={details.notes}
                      onChange={(e) => setDetails((prev) => ({ ...prev, notes: e.target.value }))}
                      className="mt-2 block w-full rounded-md border border-input bg-background px-3 py-3 text-base"
                    />
                  </label>
                </div>
              </Step>
              <Step
                number={3}
                title="Attach your receipt"
                subtitle="A receipt is required before you can submit your order."
              >
                <ReceiptUpload
                  file={receipt}
                  onChange={(file) => {
                    setReceipt(file);
                    setError("");
                  }}
                />
                <label className="mt-6 flex items-start gap-3 text-sm leading-relaxed">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-primary"
                  />
                  <span>
                    {paymentIsDemo
                      ? `Demo preview: I have attached a sample receipt for ${formatPrice(total)}.`
                      : `I have made the payment of ${formatPrice(total)} and attached my receipt.`}
                  </span>
                </label>
                {error && (
                  <p role="alert" className="mt-4 text-sm text-destructive">
                    {error}
                  </p>
                )}
                <Button
                  type="submit"
                  disabled={!receipt || !confirmed || submitting}
                  className="mt-6 h-12 w-full sm:w-auto"
                >
                  <CheckCircle2 />
                  {submitting ? "Sending order and receipt…" : "Submit order request"}
                </Button>
                <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  Your order and receipt are sent securely to the Somarchef admin for review.
                </p>
              </Step>
            </form>
          </div>
        )}
      </main>
    </ShopLayout>
  );
}

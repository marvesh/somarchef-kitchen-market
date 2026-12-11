import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Store,
  LayoutDashboard,
  Package,
  ClipboardList,
  Warehouse,
  Users,
  ArrowRight,
  CreditCard,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice, LOGO_URL, type OrderStatus, type Product } from "@/lib/store";
import {
  demoPaymentDetails,
  emptyPaymentDetails,
  paymentDetailFields,
  readPaymentDetails,
  savePaymentDetails,
  type PaymentDetails,
} from "@/lib/payment-details";
import {
  checkOwnerAccess,
  deleteProduct,
  getAdminDashboardData,
  updateOrderStatus,
  updateProductStock,
} from "@/lib/store.functions";
import { AdminProductForm } from "@/components/AdminProductForm";
import { AdminReceiptButton } from "@/components/AdminReceiptButton";
import { Button } from "@/components/ui/button";
import { MAX_PRODUCTS, canAddProduct } from "@/lib/catalog-rules";

type Tab = "overview" | "products" | "orders" | "inventory" | "customers" | "payments";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Somarchef" },
      {
        name: "description",
        content: "Manage Somarchef products, inventory, and customer order requests.",
      },
      { property: "og:title", content: "Admin Dashboard — Somarchef" },
      { property: "og:description", content: "Somarchef admin management dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("overview");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const ownerQuery = useQuery({
    queryKey: ["owner-access"],
    queryFn: () => checkOwnerAccess(),
  });

  const dashboardQuery = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => getAdminDashboardData(),
    enabled: ownerQuery.data?.isOwner === true,
  });

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  async function refreshAll() {
    await queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    await queryClient.invalidateQueries({ queryKey: ["public-products"] });
  }

  if (ownerQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Checking admin access...
      </div>
    );
  }

  if (!ownerQuery.data?.isOwner) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center text-foreground">
        <div className="max-w-md rounded-lg border border-border bg-card p-6">
          <h1 className="text-3xl font-semibold text-primary">Admin Access Only</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Signed in as{" "}
            <span className="text-foreground">{ownerQuery.data?.email ?? "unknown"}</span>. Only the
            designated Somarchef admin account can open this dashboard.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/"
              className="rounded-md border border-border px-4 py-2 text-xs font-medium hover:bg-secondary"
            >
              Back to Store
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const products = dashboardQuery.data?.products ?? [];
  const orders = dashboardQuery.data?.orders ?? [];
  const totalUnits = products.reduce((sum, p) => sum + p.stock_quantity, 0);
  const lowStock = products.filter((p) => p.stock_quantity <= 5);
  const pendingOrders = orders.filter((o) => o.status === "pending");

  async function handleDeleteProduct(id: string, name: string) {
    try {
      await deleteProduct({ data: { id } });
      toast.success(`Removed ${name}.`);
      await refreshAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete product.");
    }
  }

  async function handleStockChange(id: string, nextStock: number) {
    if (nextStock < 0) return;
    try {
      await updateProductStock({ data: { id, stock_quantity: nextStock } });
      await refreshAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update stock.");
    }
  }

  async function handleStatusChange(id: string, status: OrderStatus) {
    try {
      await updateOrderStatus({ data: { id, status } });
      toast.success(`Order marked ${status}.`);
      await refreshAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update order.");
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img src={LOGO_URL} alt="Somarchef" className="h-9 w-14 object-contain" />
            <div>
              <h1 className="text-2xl font-semibold text-primary">Somarchef Admin</h1>
              <p className="text-xs text-muted-foreground">{ownerQuery.data.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-secondary"
            >
              <Store className="h-3.5 w-3.5 text-primary" />
              View Store
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-secondary"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
        <nav
          className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6"
          aria-label="Dashboard sections"
        >
          {(["overview", "products", "orders", "inventory", "customers", "payments"] as Tab[]).map(
            (t) => {
              const Icon = {
                overview: LayoutDashboard,
                products: Package,
                orders: ClipboardList,
                inventory: Warehouse,
                customers: Users,
                payments: CreditCard,
              }[t];
              return (
                <Button
                  variant="ghost"
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`h-12 rounded-none border-b-2 px-4 text-xs font-semibold transition-colors ${
                    tab === t
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon /> <span className="capitalize">{t}</span>
                </Button>
              );
            },
          )}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {dashboardQuery.isLoading && (
          <p role="status" className="mb-6 text-sm text-muted-foreground">
            Loading your store…
          </p>
        )}
        {dashboardQuery.error && (
          <p role="alert" className="mb-6 text-sm text-destructive">
            {dashboardQuery.error.message}
          </p>
        )}
        {tab === "overview" && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs text-primary">YOUR STORE AT A GLANCE</p>
                <h2 className="mt-2 text-4xl">Welcome back, Admin.</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {pendingOrders.length} pending requests · {products.length} of {MAX_PRODUCTS}{" "}
                  catalog spaces filled
                </p>
              </div>
              <Button variant="outline" onClick={() => setTab("products")}>
                Manage products <ArrowRight />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-lg border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Products Listed</p>
                <p className="mt-1 text-3xl font-semibold text-primary">
                  {products.length}
                  <span className="text-base text-muted-foreground"> / {MAX_PRODUCTS}</span>
                </p>
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Total Units in Stock</p>
                <p className="mt-1 text-3xl font-semibold text-foreground">{totalUnits}</p>
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Pending Order Requests</p>
                <p className="mt-1 text-3xl font-semibold text-primary">{pendingOrders.length}</p>
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Low Stock Items (≤5)</p>
                <p className="mt-1 text-3xl font-semibold text-foreground">{lowStock.length}</p>
              </div>
            </div>

            <div className="border-t border-border pt-6">
              <h2 className="text-2xl font-semibold">Recent Order Requests</h2>
              {orders.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">No order requests yet.</p>
              ) : (
                <div className="mt-4 divide-y divide-border">
                  {orders.slice(0, 5).map((order) => (
                    <div
                      key={order.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium">{order.customer_name}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.order_items.length} item(s) · {order.customer_phone}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-primary">
                          {formatPrice(order.total_amount)}
                        </span>
                        <span className="rounded bg-secondary px-2 py-0.5 text-xs capitalize">
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "products" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-semibold">Products</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {products.length} / {MAX_PRODUCTS} products · {MAX_PRODUCTS - products.length}{" "}
                  spaces available
                </p>
              </div>
              {!showAddForm && !editingProduct && (
                <Button
                  type="button"
                  disabled={!canAddProduct(products.length)}
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
                >
                  <Plus className="h-4 w-4" />
                  Add Product
                </Button>
              )}
            </div>
            {!canAddProduct(products.length) && (
              <p className="text-sm text-muted-foreground">
                Your 30-product catalog is full. Edit an existing product or remove one to add a new
                item.
              </p>
            )}

            {(showAddForm || editingProduct) && (
              <AdminProductForm
                product={editingProduct}
                onCancel={() => {
                  setShowAddForm(false);
                  setEditingProduct(null);
                }}
                onSaved={async () => {
                  setShowAddForm(false);
                  setEditingProduct(null);
                  await refreshAll();
                }}
              />
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-lg border border-border bg-card"
                >
                  <div className="aspect-[16/10] w-full bg-secondary">
                    {product.resolved_image_url ? (
                      <img
                        src={product.resolved_image_url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                        No photo
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{product.category}</span>
                      <span>{product.stock_quantity} in stock</span>
                    </div>
                    <h3 className="mt-1 text-xl font-semibold">{product.name}</h3>
                    <p className="mt-1 flex-1 text-xs text-muted-foreground">
                      {product.description}
                    </p>
                    <div className="mt-4 flex items-center justify-between pt-2">
                      <span className="font-semibold text-primary">
                        {formatPrice(product.price)}
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddForm(false);
                            setEditingProduct(product);
                          }}
                          aria-label={`Edit ${product.name}`}
                          className="rounded border border-border p-1.5 hover:bg-secondary"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product.id, product.name)}
                          aria-label={`Delete ${product.name}`}
                          className="rounded border border-border p-1.5 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div className="space-y-4">
            <h2 className="text-3xl font-semibold">Order Requests</h2>
            {orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No customer order requests have been submitted yet.
              </p>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-lg border border-border bg-card p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-semibold">{order.customer_name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {order.customer_email} · {order.customer_phone}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Address:{" "}
                        {[order.delivery_address, order.delivery_city, order.delivery_state]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      {order.notes && (
                        <p className="mt-1 text-xs text-muted-foreground">Notes: {order.notes}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-semibold text-primary">
                        {formatPrice(order.total_amount)}
                      </span>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs capitalize"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="fulfilled">Fulfilled</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                    <div className="min-w-0 text-xs text-muted-foreground">
                      <p>Payment method: {order.payment_method || "Not recorded"}</p>
                      {order.payment_reference && (
                        <p className="mt-1 break-words">Reference: {order.payment_reference}</p>
                      )}
                      <p className="mt-1">
                        {order.status === "pending"
                          ? "Receipt awaiting manual payment review"
                          : "Order status: " + order.status}
                      </p>
                    </div>
                    {order.receipt_path ? (
                      <AdminReceiptButton orderId={order.id} path={order.receipt_path} />
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Legacy order · no receipt attached
                      </span>
                    )}
                  </div>
                  <ul className="border-t border-border pt-2 text-xs text-muted-foreground space-y-1">
                    {order.order_items.map((item) => (
                      <li key={item.id} className="flex justify-between">
                        <span>
                          {item.quantity} × {item.product_name}
                        </span>
                        <span>{formatPrice(item.unit_price * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "inventory" && (
          <div className="space-y-4">
            <h2 className="text-3xl font-semibold">Inventory</h2>
            <div className="overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">In Stock</th>
                    <th className="px-4 py-3 text-right">Adjust</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td className="px-4 py-3 font-medium">{product.name}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {product.category}
                      </td>
                      <td className="px-4 py-3 text-primary">{formatPrice(product.price)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            product.stock_quantity <= 5 ? "font-semibold text-destructive" : ""
                          }
                        >
                          {product.stock_quantity}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleStockChange(product.id, product.stock_quantity - 1)
                            }
                            disabled={product.stock_quantity <= 0}
                            className="rounded border border-border px-2.5 py-1 text-xs hover:bg-secondary disabled:opacity-40"
                          >
                            -1
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleStockChange(product.id, product.stock_quantity + 1)
                            }
                            className="rounded border border-border px-2.5 py-1 text-xs hover:bg-secondary"
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleStockChange(product.id, product.stock_quantity + 5)
                            }
                            className="rounded border border-border px-2.5 py-1 text-xs hover:bg-secondary"
                          >
                            +5
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {tab === "payments" && <PaymentSettings />}
        {tab === "customers" && (
          <section>
            <h2 className="text-3xl">Customers</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {dashboardQuery.data?.customers.length ?? 0} registered customer accounts
            </p>
            <div className="mt-6 overflow-x-auto border-y border-border">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs text-muted-foreground">
                  <tr>
                    <th className="px-4 py-4">Name</th>
                    <th className="px-4 py-4">Email</th>
                    <th className="px-4 py-4">Phone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {dashboardQuery.data?.customers.map((customer) => (
                    <tr key={customer.id}>
                      <td className="px-4 py-4">{customer.display_name || "Not provided"}</td>
                      <td className="px-4 py-4">{customer.email}</td>
                      <td className="px-4 py-4">{customer.phone || "Not provided"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function PaymentSettings() {
  const [details, setDetails] = useState<PaymentDetails>({ ...emptyPaymentDetails });

  useEffect(() => {
    try {
      setDetails(readPaymentDetails());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load payment settings.");
    }
  }, []);

  function saveSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      savePaymentDetails(details);
      setDetails(readPaymentDetails());
      toast.success("Payment details saved in this browser.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save payment details.");
    }
  }

  return (
    <section className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-3xl font-semibold">Payment details</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter all three bank details to replace the demo details shown at checkout.
        </p>
      </div>
      <p
        role="note"
        className="rounded-md border border-border bg-secondary p-4 text-sm leading-relaxed text-muted-foreground"
      >
        Temporary preview: these settings are saved only in this browser and will not sync to
        customers on other devices. Connect backend storage before using this for live payments.
      </p>
      <form onSubmit={saveSettings} className="space-y-5">
        {paymentDetailFields.map(({ key, label, type }) => (
          <label key={key} className="block text-sm">
            {label}
            <input
              type={type}
              maxLength={160}
              autoComplete="off"
              placeholder={demoPaymentDetails[key]}
              value={details[key]}
              onChange={(e) => setDetails((current) => ({ ...current, [key]: e.target.value }))}
              className="mt-2 block w-full rounded-md border border-input bg-background px-3 py-3 text-base"
            />
          </label>
        ))}
        <Button type="submit">Save payment details</Button>
      </form>
    </section>
  );
}

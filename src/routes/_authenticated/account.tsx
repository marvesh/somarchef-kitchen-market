import { createFileRoute, Link } from "@tanstack/react-router";
import { ShopLayout } from "@/components/ShopLayout";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "My Account — Somarchef" },
      { name: "description", content: "View your Somarchef customer profile and order history." },
    ],
  }),
  component: Account,
});

function Account() {
  return (
    <ShopLayout>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8 sm:py-14">
        <div className="mb-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-primary">Customer account</p>
          <h1 className="mt-3 text-4xl sm:text-5xl">Your profile</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Profile details and order history will appear here when secure customer access is
            available.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <section className="rounded-xl border border-border bg-card p-5 sm:p-7">
            <h2 className="text-2xl">Personal details</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              The current backend stores a customer email only. It does not provide a profile
              endpoint for contact or delivery details.
            </p>
            <dl className="mt-6 divide-y divide-border text-sm">
              {["Full name", "Email address", "Phone number", "Delivery address"].map((field) => (
                <div key={field} className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">{field}</dt>
                  <dd className="text-right text-muted-foreground">Not available yet</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-xl border border-border bg-card p-5 sm:p-7">
            <h2 className="text-2xl">Order history</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              The backend has customer order endpoints, but they require a customer session. The
              available email-only sign-in does not verify account ownership, so order details
              cannot be safely loaded yet.
            </p>
            <div className="mt-6 rounded-lg border border-dashed border-border bg-secondary/40 p-5">
              <p className="text-sm font-medium">Your orders will show here</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Once verified customer access is in place, you can review order status and past
                purchases from this page.
              </p>
            </div>
          </section>
        </div>

        <div className="mt-8 flex justify-center">
          <Button asChild>
            <Link to="/products">Browse the catalog</Link>
          </Button>
        </div>
      </main>
    </ShopLayout>
  );
}

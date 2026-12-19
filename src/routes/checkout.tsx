import { createFileRoute, Link } from "@tanstack/react-router";
import { ShopLayout } from "@/components/ShopLayout";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout unavailable — Somarchef" },
      {
        name: "description",
        content: "Checkout is paused until secure customer verification is available.",
      },
    ],
  }),
  component: Checkout,
});

function Checkout() {
  return (
    <ShopLayout>
      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-xs uppercase text-primary">Checkout</p>
        <h1 className="mt-3 text-5xl">Ordering is paused</h1>
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
          Cart and order requests will be available after the backend supports secure customer
          verification.
        </p>
        <Button asChild className="mt-8">
          <Link to="/products">Browse the catalog</Link>
        </Button>
      </main>
    </ShopLayout>
  );
}

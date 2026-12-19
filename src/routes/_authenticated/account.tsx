import { createFileRoute, Link } from "@tanstack/react-router";
import { ShopLayout } from "@/components/ShopLayout";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "My Account — Somarchef" },
      { name: "description", content: "Customer accounts are temporarily unavailable." },
    ],
  }),
  component: Account,
});

function Account() {
  return (
    <ShopLayout>
      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-xs uppercase text-primary">Customer account</p>
        <h1 className="mt-3 text-5xl">Sign-in is paused</h1>
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
          Customer accounts will return after secure email verification is available.
        </p>
        <Button asChild className="mt-8">
          <Link to="/products">Browse the catalog</Link>
        </Button>
      </main>
    </ShopLayout>
  );
}

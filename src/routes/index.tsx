import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ShoppingBag, LayoutDashboard } from "lucide-react";
import { toast } from "sonner";
import heroImage from "@/assets/kitchen-hero.webp";
import { formatPrice, LOGO_URL, type CartItem, type Product } from "@/lib/store";
import { getPublicProducts } from "@/lib/store.functions";
import { CartDrawer } from "@/components/CartDrawer";
import { supabase } from "@/integrations/supabase/client";

const productsQueryOptions = queryOptions({
  queryKey: ["public-products"],
  queryFn: () => getPublicProducts(),
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Somarchef — Kitchen Essentials" },
      {
        name: "description",
        content: "Browse in-stock pans, pots, knives, and kitchen utensils from Somarchef and submit an order request.",
      },
      { property: "og:title", content: "Somarchef — Kitchen Essentials" },
      {
        property: "og:description",
        content: "Browse in-stock cookware from Somarchef and submit your order request.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions),
  component: StorefrontPage,
});

function StorefrontPage() {
  const { data: products } = useSuspenseQuery(productsQueryOptions);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSignedInEmail(data.session?.user?.email ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedInEmail(session?.user?.email ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  function addToCart(product: Product) {
    if (product.stock_quantity <= 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock_quantity) {
          toast.info(`Only ${product.stock_quantity} in stock for ${product.name}.`);
          return prev;
        }
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    toast.success(`Added ${product.name} to your order request.`);
  }

  function updateQty(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i,
        )
        .filter((i) => i.quantity > 0),
    );
  }

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <img src={LOGO_URL} alt="Somarchef logo" className="h-10 w-10 rounded-full object-cover" />
            <span className="font-display text-2xl font-semibold tracking-wide text-primary">
              Somarchef
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to={signedInEmail ? "/admin" : "/auth"}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary sm:text-sm"
            >
              <LayoutDashboard className="h-4 w-4 text-primary" />
              <span>{signedInEmail ? "Owner Dashboard" : "Owner Sign In"}</span>
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Order ({totalItems})</span>
            </button>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <img
          src={heroImage}
          alt="Somarchef cookware arranged in a warm dark kitchen"
          className="h-[520px] w-full object-cover object-center sm:h-[580px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/65 to-background/30" />
        <div className="absolute inset-0 mx-auto flex max-w-6xl flex-col justify-end px-4 pb-14 sm:px-6 sm:pb-20">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Somarchef Kitchen Collection
          </p>
          <h1 className="mt-3 max-w-2xl text-5xl font-semibold leading-[1.05] text-foreground sm:text-6xl lg:text-7xl">
            Crafted Cookware for Everyday Mastery
          </h1>
          <p className="mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
            Browse in-stock pans, pots, knives, and utensils. Submit your order request online — payment and delivery are confirmed directly with you.
          </p>
          <div className="mt-7">
            <a
              href="#catalog"
              className="inline-flex items-center rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Explore In-Stock Cookware
            </a>
          </div>
        </div>
      </section>

      <main id="catalog" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-4xl font-semibold text-foreground sm:text-5xl">In-Stock Catalog</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Select the kitchen pieces you need and send an order request with no upfront payment.
            </p>
          </div>
        </div>

        {products.length === 0 ? (
          <p className="mt-12 text-center text-sm text-muted-foreground">
            No products are listed yet. Check back soon.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => {
              const outOfStock = product.stock_quantity <= 0;
              return (
                <article
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-lg border border-border bg-card"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary">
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
                    {product.is_sample && (
                      <span className="absolute left-2.5 top-2.5 rounded bg-background/85 px-2 py-0.5 text-[11px] font-medium text-primary">
                        Sample Item
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{product.category}</span>
                      <span>
                        {outOfStock ? "Out of stock" : `${product.stock_quantity} in stock`}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-2xl font-semibold leading-snug text-card-foreground">
                      {product.name}
                    </h3>
                    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted-foreground">
                      {product.description}
                    </p>
                    <div className="mt-4 flex items-center justify-between pt-2">
                      <span className="text-lg font-semibold text-primary">
                        {formatPrice(product.price)}
                      </span>
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => addToCart(product)}
                        className="rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {outOfStock ? "Sold Out" : "Add to Order"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Somarchef. Order requests are confirmed directly with our team.
      </footer>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={updateQty}
        onRemove={(id) => setCart((prev) => prev.filter((i) => i.product.id !== id))}
        onClear={() => setCart([])}
      />
    </div>
  );
}

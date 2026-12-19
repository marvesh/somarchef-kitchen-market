import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ChefHat, Heart, PackageCheck, ShieldCheck } from "lucide-react";
import heroImage from "@/assets/kitchen-hero.webp";
import { ShopLayout, ProductGrid } from "@/components/ShopLayout";
import { Button } from "@/components/ui/button";
import { productsQueryOptions } from "@/lib/products-query";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Somarchef — Made for Your Kitchen" },
      {
        name: "description",
        content:
          "Discover Somarchef cookware, pots, pans, and everyday kitchen essentials. Order online and arrange payment directly.",
      },
      { property: "og:title", content: "Somarchef — Made for Your Kitchen" },
      {
        property: "og:description",
        content: "Good tools. Great meals. Shop kitchen essentials from Somarchef.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions),
  component: Home,
});

function Home() {
  const { data: products } = useSuspenseQuery(productsQueryOptions);
<<<<<<< Updated upstream
  const { email } = useShop();
  const availableProducts = products.filter((product) => product.stock_quantity > 0);

=======
  const featuredProducts = products.filter((product) => product.stock_quantity > 0).slice(0, 4);
>>>>>>> Stashed changes
  return (
    <ShopLayout>
      <section className="home-cover relative isolate overflow-hidden">
        <img
          src={heroImage}
          alt="Somarchef pans and pots arranged in a kitchen"
          fetchPriority="high"
          width={1600}
          height={1000}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="home-cover-shade absolute inset-0 -z-10" />
        <div className="home-glow" aria-hidden="true" />
        <div className="home-entrance relative mx-auto flex h-full max-w-7xl flex-col justify-center px-4 py-14 sm:px-8">
          <p className="mb-5 flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-primary sm:text-xs">
            <span className="h-px w-8 bg-primary/70" />
            The everyday kitchen, elevated
          </p>
          <h1 className="max-w-2xl font-semibold leading-none">
            <span className="home-brand block text-6xl font-bold leading-[0.95] sm:text-8xl">
              Somarchef
            </span>
            <span className="mt-5 block max-w-xl text-3xl font-normal leading-tight sm:text-5xl">
              A little joy in every meal.
            </span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-foreground/80 sm:text-base">
            From the first stir to the final serving. Discover pans, pots, and kitchen essentials
            made for your everyday moments.
          </p>
          <div className="home-actions mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="hero-primary h-12 rounded-full px-6">
              <Link to="/products">
                Explore In-Stock Cookware
                <ArrowRight />
              </Link>
            </Button>
<<<<<<< Updated upstream
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 rounded-full border-primary/40 bg-background/30 px-6 backdrop-blur-sm hover:bg-accent"
            >
              <Link to={email ? "/account" : "/auth"} search={{ mode: "customer" }}>
                {email ? "My account" : "Sign in"}
              </Link>
            </Button>
          </div>
          <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Pay directly. Attach your receipt at checkout.
=======
          </div>
          <p className="mt-5 text-xs text-muted-foreground">
            Ordering is temporarily paused while secure customer access is prepared.
>>>>>>> Stashed changes
          </p>
        </div>
        <div className="home-note absolute bottom-8 right-8 hidden w-48 rounded-xl border border-primary/25 bg-background/75 p-5 backdrop-blur-md lg:block">
          <p className="text-[10px] uppercase tracking-[0.18em] text-primary">Ready to order</p>
          <p className="mt-2 text-3xl font-semibold">{availableProducts.length}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            in-stock kitchen essentials to explore
          </p>
        </div>
      </section>

      <section className="border-y border-border bg-secondary/50">
        <div className="mx-auto grid max-w-7xl gap-3 px-4 py-5 sm:grid-cols-3 sm:gap-5 sm:px-8">
          {[
            {
              Icon: ChefHat,
              title: "For every kind of cook",
              text: "Everyday essentials, thoughtfully selected.",
            },
            {
              Icon: PackageCheck,
              title: "In stock, ready for you",
              text: "Find your next kitchen favourite.",
            },
            {
              Icon: Heart,
              title: "Service with a personal touch",
              text: "Payment and delivery arranged together.",
            },
          ].map(({ Icon, title, text }) => (
            <div
              key={title}
              className="flex items-center gap-4 rounded-lg border border-border/60 bg-background/25 p-4"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
        <section aria-labelledby="favourites-title">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.18em] text-primary">
                The kitchen edit
              </p>
              <h2 id="favourites-title" className="mt-3 text-4xl sm:text-5xl">
                Everyday favourites
              </h2>
            </div>
            <Button asChild variant="link" className="shrink-0 px-0">
              <Link to="/products">
                View all
                <ArrowRight />
              </Link>
            </Button>
          </div>
<<<<<<< Updated upstream
          <ProductGrid products={availableProducts.slice(0, 4)} />
        </section>

        <section className="section-panel mt-20 rounded-2xl border border-border p-5 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.18em] text-primary">
              How ordering works
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl">Simple, personal, no card needed.</h2>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              {
                number: "01",
                title: "Choose your essentials",
                text: "Add your kitchen favourites and continue to checkout.",
              },
              {
                number: "02",
                title: "Pay directly",
                text: "Use Somarchef's external payment details. No card is charged on this site.",
              },
              {
                number: "03",
                title: "Attach your receipt",
                text: "Send your receipt and delivery details. Our admin checks payment and confirms your order.",
              },
            ].map((step) => (
              <div
                key={step.number}
                className="rounded-xl border border-border/70 bg-background/40 p-5 sm:p-6"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {step.number}
                </span>
                <h3 className="mt-5 text-xl sm:text-2xl">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
=======
          <Button asChild variant="link" className="px-0">
            <Link to="/products">
              View all
              <ArrowRight />
            </Link>
          </Button>
        </div>
        {featuredProducts.length > 0 ? (
          <ProductGrid products={featuredProducts} />
        ) : (
          <p className="text-sm text-muted-foreground">
            Our catalog is being updated. Please check back soon.
          </p>
        )}
        <section className="mt-16 border-t border-border pt-10">
          <p className="text-xs uppercase text-primary">Store update</p>
          <h2 className="mt-3 text-4xl">Secure ordering is being prepared.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Browse the catalog while customer sign-in, cart, and checkout are paused until secure
            backend email verification is ready.
          </p>
>>>>>>> Stashed changes
        </section>

        <section className="mt-8 grid gap-8 rounded-2xl border border-border bg-secondary/35 p-6 sm:grid-cols-2 sm:p-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-primary">
              More than kitchenware
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl">
              Made for the moments
              <br />
              around your table.
            </h2>
          </div>
          <div className="self-center">
            <p className="text-sm leading-relaxed text-muted-foreground">
              We believe a well-equipped kitchen is where good things begin. Somarchef brings
              together practical cookware and a love for the simple pleasure of cooking.
            </p>
            <Button asChild variant="link" className="mt-4 px-0">
              <Link to="/about">
                Meet Somarchef
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </main>
    </ShopLayout>
  );
}

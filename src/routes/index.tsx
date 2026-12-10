import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ChefHat, Heart, PackageCheck } from "lucide-react";
import heroImage from "@/assets/kitchen-hero.webp";
import { ShopLayout, ProductGrid, useShop } from "@/components/ShopLayout";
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
  const { email } = useShop();
  return (
    <ShopLayout>
      <section className="home-cover relative overflow-hidden">
        <img
          src={heroImage}
          alt="Somarchef pans and pots arranged in a kitchen"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/55 to-background/10" />
        <div className="home-entrance relative mx-auto flex h-full max-w-7xl flex-col justify-center px-4 py-14 sm:px-8">
          <p className="mb-5 flex items-center gap-3 text-xs uppercase text-primary">
            <span className="h-px w-8 bg-border" />
            The everyday kitchen, elevated
          </p>
          <h1 className="max-w-xl text-6xl font-semibold leading-none sm:text-7xl">
            <span className="home-brand font-bold">Somarchef</span>
            <span className="mt-3 block text-4xl font-normal leading-tight sm:text-5xl">
              A little joy in every meal.
            </span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-foreground/80">
            From the first stir to the final serving. Discover pans, pots, and kitchen essentials
            made for your everyday moments.
          </p>
          <div className="home-actions mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-orchid px-5 text-white hover:bg-wisteria">
              <Link to="/products">
                Explore In-Stock Cookware
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="px-5">
              <Link to={email ? "/account" : "/auth"} search={{ mode: "customer" }}>
                {email ? "My account" : "Sign in"}
              </Link>
            </Button>
          </div>
          <p className="mt-5 text-xs text-muted-foreground">
            Pay directly. Attach your receipt at checkout.
          </p>
        </div>
      </section>
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:grid-cols-3 sm:px-8">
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
            <div key={title} className="flex items-center gap-4">
              <Icon className="h-7 w-7 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase text-primary">The kitchen edit</p>
            <h2 className="mt-2 text-4xl sm:text-5xl">Everyday favourites</h2>
          </div>
          <Button asChild variant="link" className="px-0">
            <Link to="/products">
              View all
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <ProductGrid products={products.filter((p) => p.stock_quantity > 0).slice(0, 4)} />
        <section className="mt-16 border-t border-border pt-10">
          <p className="text-xs uppercase text-primary">How ordering works</p>
          <h2 className="mt-3 text-4xl">Simple, personal, no card needed.</h2>
          <div className="mt-8 grid gap-7 sm:grid-cols-3">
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
              <div key={step.number}>
                <span className="text-xs text-primary">{step.number}</span>
                <h3 className="mt-3 text-2xl">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="mt-16 grid gap-8 border-y border-border py-10 sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase text-primary">More than kitchenware</p>
            <h2 className="mt-3 text-4xl">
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

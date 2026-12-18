import { createFileRoute, Link } from "@tanstack/react-router";
import { Star, ArrowRight, Quote } from "lucide-react";
import { ShopLayout } from "@/components/ShopLayout";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/kitchen-hero.webp";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our Story — Somarchef" },
      {
        name: "description",
        content:
          "Meet Somarchef, discover our mission to make everyday cooking a pleasure, and explore our customer review section.",
      },
      { property: "og:title", content: "Our Story — Somarchef" },
      {
        property: "og:description",
        content: "Kitchen essentials. Thoughtful service. A love of everyday cooking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

function About() {
  return (
    <ShopLayout>
      <section className="relative isolate flex min-h-[420px] items-center overflow-hidden">
        <img
          src={heroImage}
          alt="Somarchef kitchen cookware"
          fetchPriority="high"
          width={1600}
          height={1000}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="home-cover-shade absolute inset-0 -z-10" />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-primary">Our story</p>
          <h1 className="mt-4 text-5xl sm:text-6xl">About Somarchef</h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-foreground/85 sm:text-lg">
            For the love of cooking.
            <br />
            For the people around your table.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20">
        <section className="grid gap-8 rounded-2xl border border-border bg-card/35 p-6 sm:grid-cols-2 sm:p-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-primary">Why Somarchef</p>
            <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">
              A good kitchen starts
              <br />
              with the essentials.
            </h2>
          </div>
          <div className="space-y-4 self-center text-sm leading-relaxed text-muted-foreground">
            <p>
              Somarchef is a kitchenware business bringing together cookware, utensils, and
              practical tools for everyday cooking. From reliable pans to the spoon you reach for
              daily, our collection is built around the things a kitchen truly needs.
            </p>
            <p>
              We keep shopping personal: browse what's in stock, send your order request, and
              arrange payment and delivery directly with our team.
            </p>
          </div>
        </section>

        <section className="my-14 grid gap-4 sm:grid-cols-3">
          {[
            {
              n: "01",
              title: "Our mission",
              text: "To make everyday cooking more enjoyable with thoughtfully selected kitchen essentials and approachable service.",
            },
            {
              n: "02",
              title: "Our vision",
              text: "To become a trusted part of your kitchen, from the first meal you make to the traditions you pass on.",
            },
            {
              n: "03",
              title: "Our promise",
              text: "Clear product information, honest stock availability, and a personal conversation about your order.",
            },
          ].map((item) => (
            <article
              key={item.n}
              className="rounded-xl border border-border bg-secondary/30 p-5 sm:p-6"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {item.n}
              </span>
              <h3 className="mt-5 text-2xl sm:text-3xl">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
            </article>
          ))}
        </section>

        <section>
          <p className="text-[11px] uppercase tracking-[0.18em] text-primary">
            Around our customers' tables
          </p>
          <h2 className="mt-3 text-4xl">Customer voices</h2>
          <p className="mt-3 text-xs text-muted-foreground">
            Sample reviews for layout preview — not real customer testimonials.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              {
                name: "Amara · Sample",
                text: "The kind of kitchen essentials you reach for every day. My new pan has quickly become a favourite.",
              },
              {
                name: "Daniel · Sample",
                text: "A lovely selection and a personal touch. Getting my order sorted felt simple and straightforward.",
              },
              {
                name: "Tolu · Sample",
                text: "Everything I needed to give my kitchen a fresh start. I especially love the utensil set.",
              },
            ].map((review) => (
              <article
                key={review.name}
                className="flex flex-col rounded-xl border border-border bg-card p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex gap-1 text-primary" aria-label="Sample five-star rating">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-primary/50" aria-hidden="true" />
                </div>
                <p className="mt-5 flex-1 text-sm leading-relaxed">“{review.text}”</p>
                <p className="mt-6 border-t border-border pt-4 text-xs text-muted-foreground">
                  {review.name}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="section-panel mt-14 flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-border p-6 sm:p-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-primary">
              Your kitchen, your choice
            </p>
            <h2 className="mt-3 text-3xl">Find something for your kitchen.</h2>
          </div>
          <Button asChild size="lg" className="rounded-full px-6">
            <Link to="/products">
              Explore the collection
              <ArrowRight />
            </Link>
          </Button>
        </section>
      </main>
    </ShopLayout>
  );
}

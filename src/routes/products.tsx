import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal } from "lucide-react";
import { ShopLayout, ProductGrid } from "@/components/ShopLayout";
import { Button } from "@/components/ui/button";
import { productsQueryOptions } from "@/lib/products-query";
import { PRODUCT_CATEGORIES } from "@/lib/store";

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: "In-Stock Products — Somarchef" },
      {
        name: "description",
        content: "Shop Somarchef's in-stock pans, pots, utensils, knives, bakeware, and cookware.",
      },
      { property: "og:title", content: "In-Stock Products — Somarchef" },
      {
        property: "og:description",
        content: "Discover the complete Somarchef kitchen collection.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions),
  component: Products,
});

function Products() {
  const { data } = useSuspenseQuery(productsQueryOptions);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const inStockProducts = data.filter((product) => product.stock_quantity > 0);
  const products = data
    .filter(
      (product) =>
        product.stock_quantity > 0 &&
        (category === "All" || category === product.category) &&
        `${product.name} ${product.description}`.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0));

  return (
    <ShopLayout>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14">
        <section className="collection-intro rounded-2xl border border-border px-5 py-8 sm:px-8 sm:py-10">
          <p className="text-[11px] uppercase tracking-[0.18em] text-primary">
            Find your kitchen favourites
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl leading-tight sm:text-6xl">
            The Somarchef Collection
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Pots, pans, and all the little things that bring a kitchen to life.
          </p>
        </section>

        <section
          aria-label="Product filters"
          className="my-8 rounded-xl border border-border bg-card/40 p-4 sm:p-5"
        >
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <label className="flex h-11 min-w-0 items-center gap-3 rounded-lg border border-input bg-background px-3 focus-within:border-primary">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="search"
                aria-label="Search products"
                placeholder="Search the collection"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-full w-full min-w-0 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
              />
            </label>
            <label className="flex h-11 items-center gap-2 rounded-lg border border-input bg-background px-3 focus-within:border-primary">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="sr-only">Sort products</span>
              <select
                aria-label="Sort products"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="h-full bg-transparent text-sm outline-hidden"
              >
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </label>
          </div>
          <div
            role="group"
            aria-label="Product categories"
            className="mt-4 flex gap-2 overflow-x-auto pb-1"
          >
            {["All", ...PRODUCT_CATEGORIES].map((item) => (
              <Button
                key={item}
                size="sm"
                variant={category === item ? "default" : "ghost"}
                onClick={() => setCategory(item)}
                className="shrink-0 rounded-full px-4"
              >
                {item}
              </Button>
            ))}
          </div>
        </section>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>
            <span className="font-semibold text-foreground">{products.length}</span> in-stock{" "}
            {products.length === 1 ? "product" : "products"}
          </p>
          <p>Prices reflect the current catalog.</p>
        </div>

        {products.length ? (
          <ProductGrid products={products} />
        ) : data.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-5 py-20 text-center">
            <Search className="mx-auto h-7 w-7 text-primary" />
            <h2 className="mt-4 text-2xl">Our catalog is being updated</h2>
            <p className="mt-2 text-sm text-muted-foreground">Please check back soon.</p>
          </div>
        ) : inStockProducts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-5 py-20 text-center">
            <Search className="mx-auto h-7 w-7 text-primary" />
            <h2 className="mt-4 text-2xl">No products in stock</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Please check back soon for available products.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border px-5 py-20 text-center">
            <Search className="mx-auto h-7 w-7 text-primary" />
            <h2 className="mt-4 text-2xl">No matching products</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Try another search or choose a different category.
            </p>
          </div>
        )}
      </main>
    </ShopLayout>
  );
}

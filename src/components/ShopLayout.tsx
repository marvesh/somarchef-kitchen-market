import { createContext, useContext, useEffect, useId, useState, type ReactNode } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, MapPin, ShoppingBag, UserRound, LogOut } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { CartDrawer } from "@/components/CartDrawer";
import { LOGO_URL, formatPrice, type CartItem, type Product } from "@/lib/store";

const ShopContext = createContext<{
  email: string | null;
  cart: CartItem[];
  add: (p: Product) => void;
  openCart: () => void;
  clearCart: () => void;
  signOut: () => Promise<void>;
} | null>(null);
export function useShop() {
  const value = useContext(ShopContext);
  if (!value) throw new Error("Missing shop provider");
  return value;
}
export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setEmail(session?.user.email ?? null);
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => subscription.unsubscribe();
  }, [router, queryClient]);
  function add(product: Product) {
    if (product.stock_quantity <= 0) return;
    const existing = cart.find((i) => i.product.id === product.id);
    if (existing && existing.quantity >= product.stock_quantity) {
      toast.info("You have added all available stock.");
      return;
    }
    setCart((prev) =>
      existing
        ? prev.map((i) => (i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i))
        : [...prev, { product, quantity: 1 }],
    );
    toast.success(`${product.name} added to your order.`);
  }
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await router.navigate({ to: "/", replace: true });
  }
  return (
    <ShopContext.Provider
      value={{
        email,
        cart,
        add,
        openCart: () => setOpen(true),
        clearCart: () => setCart([]),
        signOut,
      }}
    >
      {children}
      <CartDrawer
        open={open}
        onClose={() => setOpen(false)}
        items={cart}
        onUpdateQty={(id, delta) =>
          setCart((prev) =>
            prev
              .map((i) =>
                i.product.id === id
                  ? { ...i, quantity: Math.min(i.product.stock_quantity, i.quantity + delta) }
                  : i,
              )
              .filter((i) => i.quantity > 0),
          )
        }
        onRemove={(id) => setCart((prev) => prev.filter((i) => i.product.id !== id))}
        onClear={() => setCart([])}
      />
    </ShopContext.Provider>
  );
}
export function SocialLinks() {
  return (
    <div className="flex items-center gap-1" aria-label="Social accounts">
      <Button
        asChild
        variant="ghost"
        size="icon"
        title="Somarchef on Facebook"
        aria-label="Somarchef on Facebook"
      >
        <a href="https://www.facebook.com/SomaRchef" target="_blank" rel="noreferrer">
          <FacebookMark />
        </a>
      </Button>
      <Button
        asChild
        variant="ghost"
        size="icon"
        title="Somarchef on Instagram"
        aria-label="Somarchef on Instagram"
      >
        <a
          href="https://www.instagram.com/somarchef_pots_bowls_n_kitchen?lqvp=cDFycGl3a2dodzhs"
          target="_blank"
          rel="noreferrer"
        >
          <InstagramMark />
        </a>
      </Button>
      <Button
        asChild
        variant="ghost"
        size="icon"
        title="Chat with Somarchef on WhatsApp"
        aria-label="Chat with Somarchef on WhatsApp"
      >
        <a href="https://wa.link/66vs3p" target="_blank" rel="noreferrer">
          <WhatsAppMark />
        </a>
      </Button>
    </div>
  );
}

function FacebookMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#1877F2"
        d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073c0 6.019 4.388 11.02 10.125 11.879v-8.4H7.078v-3.479h3.047V9.424c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953h-1.513c-1.491 0-1.956.927-1.956 1.878v2.252h3.328l-.532 3.479h-2.796v8.4C19.612 23.093 24 18.092 24 12.073Z"
      />
    </svg>
  );
}

function InstagramMark() {
  const gradientId = `instagram-gradient-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="2"
      />
      <circle cx="12" cy="12" r="4" fill="none" stroke={`url(#${gradientId})`} strokeWidth="2" />
      <circle cx="17.5" cy="6.8" r="1.2" fill="#D62976" />
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FEDA75" />
          <stop offset="35%" stopColor="#FA7E1E" />
          <stop offset="60%" stopColor="#D62976" />
          <stop offset="82%" stopColor="#962FBF" />
          <stop offset="100%" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function WhatsAppMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path fill="#25D366" d="M12 2a9.8 9.8 0 0 0-8.45 14.76L2.2 22l5.38-1.3A9.8 9.8 0 1 0 12 2Z" />
      <path
        fill="white"
        d="M16.95 14.4c-.27-.14-1.58-.78-1.82-.87-.25-.09-.42-.14-.6.14-.17.27-.68.87-.83 1.05-.15.18-.3.2-.57.07-.27-.14-1.13-.42-2.14-1.33-.79-.7-1.32-1.57-1.47-1.84-.15-.27-.02-.42.11-.55.12-.12.27-.3.41-.45.14-.15.18-.26.27-.44.09-.18.05-.34-.02-.48-.07-.14-.6-1.45-.82-1.99-.22-.52-.44-.45-.6-.46h-.51c-.18 0-.47.07-.71.34-.25.27-.94.92-.94 2.23s.96 2.59 1.09 2.77c.14.18 1.89 2.88 4.58 4.04.64.27 1.14.44 1.53.56.64.2 1.22.17 1.68.1.51-.08 1.58-.65 1.8-1.28.22-.63.22-1.17.15-1.28-.06-.12-.24-.19-.51-.33Z"
      />
    </svg>
  );
}

export function ShopLayout({ children }: { children: ReactNode }) {
  const { email, cart, openCart, signOut } = useShop();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex flex-col items-center justify-center gap-1 border-b border-border bg-secondary px-3 py-2 text-center text-[11px] text-secondary-foreground sm:flex-row sm:gap-4">
        <span>
          Good food starts with good tools.{" "}
          <span className="text-primary">Welcome to Somarchef.</span>
        </span>
        <a
          href="https://maps.app.goo.gl/Y3PCm3TtaQcJ8xDw6"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 hover:text-primary"
        >
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="sm:hidden">Visit us in Idumota, Lagos.</span>
          <span className="hidden sm:inline">
            Shop 76, Promise Line, Ebutero Market, Idumota, Lagos, Lagos State, Nigeria.
          </span>
        </a>
      </div>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:flex sm:justify-between sm:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-2">
            <img
              src={LOGO_URL}
              alt="Somarchef"
              className="h-14 w-24 shrink-0 object-contain sm:h-16 sm:w-28"
            />
          </Link>
          <nav
            className="order-3 col-span-2 flex w-full justify-center gap-1 border-t border-border pt-2 text-sm sm:order-none sm:w-auto sm:gap-2 sm:border-0 sm:pt-0"
            aria-label="Main navigation"
          >
            {[
              { to: "/", label: "Home" },
              { to: "/products", label: "Product" },
              { to: "/about", label: "About" },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeProps={{ className: "bg-secondary text-primary" }}
                activeOptions={{ exact: true }}
                className="rounded-full px-5 py-2 text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <SocialLinks />
            </div>
            {email && (
              <Button asChild variant="ghost" size="icon" title="My account">
                <Link to="/account">
                  <UserRound />
                </Link>
              </Button>
            )}
            <Button onClick={openCart} size="sm" className="rounded-full px-4">
              <ShoppingBag />
              Order ({cart.reduce((n, i) => n + i.quantity, 0)})
            </Button>
          </div>
        </div>
        <div className="flex justify-center border-t border-border md:hidden">
          <SocialLinks />
        </div>
      </header>
      {children}
      <footer className="mt-12 border-t border-border">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-8">
          <div>
            <p className="font-display text-3xl text-primary">Somarchef</p>
            <p className="mt-2 max-w-xs text-sm text-muted-foreground">
              Kitchen essentials for the meals, moments, and memories you make.
            </p>
            <a
              href="https://maps.app.goo.gl/Y3PCm3TtaQcJ8xDw6"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex max-w-sm items-start gap-2 text-sm text-muted-foreground hover:text-primary"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Shop 76, Promise Line, Ebutero Market, Idumota, Lagos, Lagos State, Nigeria.
              </span>
            </a>
          </div>
          <div className="flex items-start gap-6 text-sm">
            <Link to="/products">Product</Link>
            <Link to="/about">About</Link>
            <Link to="/auth" search={{ mode: "admin" }}>
              Admin
            </Link>
          </div>
          <div className="sm:justify-self-end">
            <SocialLinks />
            {email && (
              <Button variant="ghost" size="sm" onClick={signOut}>
                <LogOut />
                Sign out
              </Button>
            )}
          </div>
        </div>
        <div className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Somarchef · Payment and delivery confirmed directly.
        </div>
      </footer>
    </div>
  );
}
export function ProductGrid({ products }: { products: Product[] }) {
  const { add } = useShop();
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
      {products.map((p) => {
        const productName = p.name.replace(/^Sample /, "");
        return (
          <article
            key={p.id}
            className="product-card group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card"
          >
            <div className="relative aspect-square overflow-hidden bg-secondary">
              {p.resolved_image_url ? (
                <img
                  src={p.resolved_image_url}
                  alt={p.name}
                  loading="lazy"
                  width={600}
                  height={600}
                  className="h-full w-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 px-3 text-center text-xs text-muted-foreground">
                  <ShoppingBag className="h-7 w-7 text-primary/60" />
                  Photo coming soon
                </div>
              )}
              <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                {p.is_sample ? (
                  <span className="rounded-full border border-border/60 bg-background/90 px-2.5 py-1 text-[9px] font-medium tracking-[0.12em] text-primary backdrop-blur-sm">
                    SAMPLE
                  </span>
                ) : (
                  <span />
                )}
              </div>
              <span className="absolute bottom-3 right-3 rounded-full border border-border/60 bg-background/90 px-2.5 py-1 text-[9px] backdrop-blur-sm sm:text-[10px]">
                {p.stock_quantity} in stock
              </span>
            </div>
            <div className="flex flex-1 flex-col p-3 sm:p-5">
              <p className="text-[9px] uppercase tracking-[0.14em] text-muted-foreground sm:text-[11px]">
                {p.category}
              </p>
              <h3 className="mt-2 text-base leading-snug sm:text-xl">{productName}</h3>
              <p className="mt-2 line-clamp-2 text-[10px] leading-relaxed text-muted-foreground sm:text-xs">
                {p.description}
              </p>
              <div className="mt-auto pt-4">
                <span className="block text-sm font-semibold text-primary sm:text-lg">
                  {formatPrice(p.price)}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-3 h-9 w-full justify-between rounded-lg px-3 text-[11px] group-hover:border-primary/60 sm:text-xs"
                  onClick={() => add(p)}
                  disabled={p.stock_quantity <= 0}
                  aria-label={`Add ${productName} to order`}
                >
                  <span className="sm:hidden">Add</span>
                  <span className="hidden sm:inline">Add to order</span>
                  <ArrowUpRight />
                </Button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

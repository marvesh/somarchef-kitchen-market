import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, Facebook, Instagram, ShoppingBag, UserRound, LogOut } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { CartDrawer } from "@/components/CartDrawer";
import { LOGO_URL, formatPrice, type CartItem, type Product } from "@/lib/store";

const ShopContext = createContext<{ email: string | null; cart: CartItem[]; add: (p: Product) => void; openCart: () => void; clearCart: () => void; signOut: () => Promise<void> } | null>(null);
export function useShop() { const value = useContext(ShopContext); if (!value) throw new Error("Missing shop provider"); return value; }
export function ShopProvider({ children }: { children: ReactNode }) {
 const [cart, setCart] = useState<CartItem[]>([]);
 const [open, setOpen] = useState(false);
 const [email, setEmail] = useState<string | null>(null);
 const router = useRouter(); const queryClient = useQueryClient();
 useEffect(() => {
  supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
   if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
   setEmail(session?.user.email ?? null); router.invalidate();
   if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
  });
  return () => subscription.unsubscribe();
 }, [router, queryClient]);
 function add(product: Product) {
  if (product.stock_quantity <= 0) return;
  const existing = cart.find(i => i.product.id === product.id);
  if (existing && existing.quantity >= product.stock_quantity) { toast.info("You have added all available stock."); return; }
  setCart(prev => existing ? prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) : [...prev, { product, quantity: 1 }]);
  toast.success(`${product.name} added to your order.`);
 }
 async function signOut() { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await router.navigate({ to: "/", replace: true }); }
 return <ShopContext.Provider value={{ email, cart, add, openCart: () => setOpen(true), clearCart: () => setCart([]), signOut }}>{children}<CartDrawer open={open} onClose={() => setOpen(false)} items={cart} onUpdateQty={(id, delta) => setCart(prev => prev.map(i => i.product.id === id ? { ...i, quantity: Math.min(i.product.stock_quantity, i.quantity + delta) } : i).filter(i => i.quantity > 0))} onRemove={id => setCart(prev => prev.filter(i => i.product.id !== id))} onClear={() => setCart([])} /></ShopContext.Provider>;
}
export function SocialLinks() {
 return <div className="flex items-center gap-1" aria-label="Social accounts">{[{ name: "Facebook", Icon: Facebook }, { name: "Instagram", Icon: Instagram }, { name: "Google", Icon: UserRound }].map(({ name, Icon }) => <Button key={name} variant="ghost" size="icon" title={`${name} — account link coming soon`} aria-label={`${name} account link coming soon`} onClick={() => toast.info(`${name} account link coming soon.`)}><Icon className="h-4 w-4" /></Button>)}</div>;
}
export function ShopLayout({ children }: { children: ReactNode }) {
 const { email, cart, openCart, signOut } = useShop();
 return <div className="min-h-screen bg-background text-foreground"><div className="border-b border-border bg-secondary py-2 text-center text-[11px] text-secondary-foreground">Good food starts with good tools. <span className="text-primary">Welcome to Somarchef.</span></div><header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md"><div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:justify-between px-4 py-3 sm:px-8"><Link to="/" className="flex min-w-0 items-center gap-2"><img src={LOGO_URL} alt="Somarchef" className="h-11 w-11 shrink-0 rounded-full"/><span className="font-display text-2xl font-semibold text-primary sm:text-3xl">Somarchef</span></Link><nav className="order-3 col-span-2 flex w-full justify-center gap-8 border-t border-border pt-3 text-sm sm:order-none sm:w-auto sm:border-0 sm:pt-0" aria-label="Main navigation">{[{ to: "/", label: "Home" }, { to: "/products", label: "Product" }, { to: "/about", label: "About" }].map(item => <Link key={item.to} to={item.to} activeProps={{ className: "text-primary" }} activeOptions={{ exact: true }} className="transition-colors hover:text-primary">{item.label}</Link>)}</nav><div className="flex items-center gap-2"><div className="hidden md:block"><SocialLinks /></div>{email && <Button asChild variant="ghost" size="icon" title="My account"><Link to="/account"><UserRound /></Link></Button>}<Button variant="outline" onClick={openCart} size="sm"><ShoppingBag />Order ({cart.reduce((n, i) => n + i.quantity, 0)})</Button></div></div><div className="flex justify-center border-t border-border md:hidden"><SocialLinks /></div></header>{children}<footer className="mt-12 border-t border-border"><div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-8"><div><p className="font-display text-3xl text-primary">Somarchef</p><p className="mt-2 max-w-xs text-sm text-muted-foreground">Kitchen essentials for the meals, moments, and memories you make.</p></div><div className="flex items-start gap-6 text-sm"><Link to="/products">Product</Link><Link to="/about">About</Link><Link to="/auth" search={{ mode: "admin" }}>Admin</Link></div><div className="sm:justify-self-end"><SocialLinks />{email && <Button variant="ghost" size="sm" onClick={signOut}><LogOut />Sign out</Button>}</div></div><div className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Somarchef · Payment and delivery confirmed directly.</div></footer></div>;
}
export function ProductGrid({ products }: { products: Product[] }) {
 const { add } = useShop();
 return <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{products.map(p => <article key={p.id} className="group"><div className="relative aspect-square overflow-hidden rounded-md bg-secondary">{p.resolved_image_url ? <img src={p.resolved_image_url} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-muted-foreground">Photo coming soon</div>}{p.is_sample && <span className="absolute left-3 top-3 rounded bg-background/90 px-2 py-1 text-[10px] text-primary">SAMPLE</span>}<span className="absolute bottom-3 right-3 rounded bg-background/90 px-2 py-1 text-[10px]">{p.stock_quantity} in stock</span></div><p className="mt-4 text-[11px] uppercase text-muted-foreground">{p.category}</p><h3 className="mt-1 text-2xl leading-tight">{p.name.replace(/^Sample /, "")}</h3><p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{p.description}</p><div className="mt-4 flex items-center justify-between gap-2"><span className="font-semibold text-primary">{formatPrice(p.price)}</span><Button size="sm" variant="outline" onClick={() => add(p)} disabled={p.stock_quantity <= 0}>Add to order<ArrowUpRight /></Button></div></article>)}</div>;
}

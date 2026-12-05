import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { LOGO_URL } from "@/lib/store";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { useShop } from "@/components/ShopLayout";
export const Route = createFileRoute("/auth")({
 validateSearch: (search: Record<string, unknown>): { mode?: "admin" | "customer" } => ({ mode: search["mode"] === "admin" ? "admin" : "customer" }),
 head: () => ({ meta: [{ title: "Sign In — Somarchef" }, { name: "description", content: "Sign in to Somarchef with your Google account. No passwords or emailed links." }, { property: "og:title", content: "Sign In — Somarchef" }, { property: "og:description", content: "Google sign-in for Somarchef customers and admin." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: AuthPage,
});
function AuthPage() {
 const { mode } = Route.useSearch(); const admin = mode === "admin"; const { email } = useShop(); const navigate = useNavigate(); const [loading, setLoading] = useState(false);
 useEffect(() => { if (email) navigate({ to: admin ? "/admin" : "/account", replace: true }); }, [email, admin, navigate]);
 async function signIn() {
  setLoading(true);
  try {
   const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth?mode=${admin ? "admin" : "customer"}`, extraParams: { prompt: "select_account" } });
   if (result.error) throw new Error(result.error.message);
   if (result.redirected) return;
   const { data } = await supabase.auth.getUser();
   if (data.user) await navigate({ to: admin ? "/admin" : "/account", replace: true });
  } catch (error) { toast.error(error instanceof Error ? error.message : "Could not sign in."); } finally { setLoading(false); }
 }
 return <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12"><div className="w-full max-w-sm rounded-lg border border-border bg-card p-8 text-center"><img src={LOGO_URL} alt="Somarchef" className="mx-auto h-16 w-16 rounded-full"/><p className="mt-5 text-xs uppercase text-primary">{admin ? "Admin access" : "Your kitchen, your account"}</p><h1 className="mt-3 text-4xl">Welcome to Somarchef</h1><p className="my-5 text-sm leading-relaxed text-muted-foreground">{admin ? "Sign in with the designated admin Google account." : "Keep your name, email, and phone together in your customer account."}</p><GoogleSignInButton onClick={signIn} disabled={loading}/><p className="mt-3 text-xs text-muted-foreground">No password. No email link.</p><Link to="/" className="mt-8 inline-block text-sm text-primary">← Back to the store</Link></div></div>;
}

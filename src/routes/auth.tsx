import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { LOGO_URL } from "@/lib/store";
import { useShop } from "@/components/ShopLayout";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { mode?: "admin" | "customer" } => ({
    mode: search["mode"] === "admin" ? "admin" : "customer",
  }),
  head: () => ({
    meta: [
      { title: "Sign In — Somarchef" },
      { name: "description", content: "Sign in to Somarchef using email." },
      { property: "og:title", content: "Sign In — Somarchef" },
      { property: "og:description", content: "Sign in to your Somarchef account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});
function AuthPage() {
  const { mode } = Route.useSearch();
  const admin = mode === "admin";
  const { email } = useShop();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [password, setPassword] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerEmailSent, setCustomerEmailSent] = useState(false);
  useEffect(() => {
    if (email) navigate({ to: admin ? "/admin" : "/account", replace: true });
  }, [email, admin, navigate]);
  async function signInAdminWithPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: adminEmail.trim(),
        password,
      });
      if (error) throw error;
      await navigate({ to: "/admin", replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  }
  async function sendCustomerSignInLink(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: customerEmail.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth?mode=customer`,
          shouldCreateUser: true,
        },
      });
      if (error) throw error;
      setCustomerEmailSent(true);
      toast.success("Check your email for a secure sign-in link.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send a sign-in link.");
    } finally {
      setLoading(false);
    }
  }
  async function sendPasswordReset() {
    if (!adminEmail.trim()) {
      toast.error("Enter your admin email first.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(adminEmail.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      toast.success("If an account exists for that email, a password reset link is on its way.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not send a password reset email.",
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm rounded-lg border border-border bg-card p-8 text-center">
        <img src={LOGO_URL} alt="Somarchef" className="mx-auto h-16 w-24 object-contain" />
        <p className="mt-5 text-xs uppercase text-primary">
          {admin ? "Admin access" : "Your kitchen, your account"}
        </p>
        <h1 className="mt-3 text-4xl">Welcome to Somarchef</h1>
        <p className="my-5 text-sm leading-relaxed text-muted-foreground">
          {admin
            ? "Sign in to the dashboard with your admin email and password."
            : "Keep your name, email, and phone together in your customer account."}
        </p>
        {admin ? (
          <form onSubmit={signInAdminWithPassword} className="space-y-4 text-left">
            <label className="block text-sm">
              Email
              <input
                type="email"
                autoComplete="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="mt-2 block w-full rounded-md border border-input bg-background px-3 py-3 text-base"
              />
            </label>
            <label className="block text-sm">
              Password
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 block w-full rounded-md border border-input bg-background px-3 py-3 text-base"
              />
            </label>
            <Button type="submit" disabled={loading} className="h-11 w-full">
              {loading ? "Signing in…" : "Sign in to dashboard"}
            </Button>
            <Button
              type="button"
              variant="link"
              disabled={loading}
              onClick={sendPasswordReset}
              className="w-full"
            >
              Forgot password?
            </Button>
          </form>
        ) : (
          <form onSubmit={sendCustomerSignInLink} className="space-y-4 text-left">
            <label className="block text-sm">
              Email
              <input
                type="email"
                autoComplete="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="mt-2 block w-full rounded-md border border-input bg-background px-3 py-3 text-base"
              />
            </label>
            <Button type="submit" disabled={loading} className="h-11 w-full">
              {loading
                ? "Sending link…"
                : customerEmailSent
                  ? "Send another sign-in link"
                  : "Continue with email"}
            </Button>
            <p role="status" className="text-center text-xs text-muted-foreground">
              {customerEmailSent
                ? "Check your inbox for the sign-in link. No password is needed."
                : "We’ll email you a secure sign-in link. No password is needed."}
            </p>
          </form>
        )}
        <Link to="/" className="mt-8 inline-block text-sm text-primary">
          ← Back to the store
        </Link>
      </div>
    </div>
  );
}

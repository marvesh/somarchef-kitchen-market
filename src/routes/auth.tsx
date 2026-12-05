import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { LOGO_URL } from "@/lib/store";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Admin Sign In — Somarchef" },
      { name: "description", content: "Sign in to manage Somarchef products, inventory, and orders." },
      { property: "og:title", content: "Admin Sign In — Somarchef" },
      { property: "og:description", content: "Admin sign-in for the Somarchef dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [linkSent, setLinkSent] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        navigate({ to: "/admin", replace: true });
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        navigate({ to: "/admin", replace: true });
      }
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  async function handleOAuth(provider: "google" | "lovable") {
    setLoading(true);
    const { error } = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
    });
    if (error) {
      toast.error(error.message);
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/auth` },
      });
      if (error) throw error;
      setLinkSent(true);
      toast.success("Sign-in link sent to your email.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send sign-in link.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-sm rounded-lg border border-border bg-card p-6 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <img src={LOGO_URL} alt="Somarchef logo" className="h-14 w-14 rounded-full object-cover" />
          <h1 className="mt-3 text-3xl font-semibold text-primary">Somarchef Admin</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Enter your email to receive a one-click sign-in link — no password needed.
          </p>
        </div>

        {linkSent ? (
          <div className="mt-6 rounded-md border border-border bg-secondary/50 p-4 text-center text-sm">
            <p className="font-medium text-foreground">Check your email</p>
            <p className="mt-1 text-xs text-muted-foreground">
              We sent a sign-in link to <span className="text-foreground">{email}</span>. Click it to open the Admin Dashboard.
            </p>
            <button
              type="button"
              onClick={() => setLinkSent(false)}
              className="mt-3 text-xs text-primary hover:underline"
            >
              Use a different email
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleOAuth("google")}
                className="w-full rounded-md border border-border bg-secondary px-4 py-2.5 text-sm font-medium text-secondary-foreground hover:bg-accent disabled:opacity-50"
              >
                Continue with Google
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleOAuth("lovable")}
                className="w-full rounded-md border border-border bg-secondary px-4 py-2.5 text-sm font-medium text-secondary-foreground hover:bg-accent disabled:opacity-50"
              >
                Continue with Lovable
              </button>
            </div>

            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              <span>or email</span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="somarchefproduct@gmail.com"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-md bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
              >
                {loading ? "Sending Link..." : "Send Sign-In Link"}
              </button>
            </form>
          </>
        )}

        <div className="mt-6 border-t border-border pt-4 text-center">
          <Link to="/" className="text-xs text-muted-foreground hover:text-primary">
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
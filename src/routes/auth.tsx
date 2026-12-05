import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { LOGO_URL } from "@/lib/store";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Owner Sign In — Somarchef" },
      { name: "description", content: "Sign in to manage Somarchef products, inventory, and orders." },
      { property: "og:title", content: "Owner Sign In — Somarchef" },
      { property: "og:description", content: "Owner sign-in for the Somarchef dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [awaitingConfirm, setAwaitingConfirm] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        navigate({ to: "/admin", replace: true });
      }
    });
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
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/admin", replace: true });
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (data.session) {
          navigate({ to: "/admin", replace: true });
        } else {
          setAwaitingConfirm(true);
        }
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Password reset link sent to your email.");
        setMode("signin");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-sm rounded-lg border border-border bg-card p-6 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <img src={LOGO_URL} alt="Somarchef logo" className="h-14 w-14 rounded-full object-cover" />
          <h1 className="mt-3 text-3xl font-semibold text-primary">Somarchef Owner</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Sign in to manage products, inventory, and customer order requests.
          </p>
        </div>

        {awaitingConfirm ? (
          <div className="mt-6 rounded-md border border-border bg-secondary/50 p-4 text-center text-sm">
            <p className="font-medium text-foreground">Check your email</p>
            <p className="mt-1 text-xs text-muted-foreground">
              We sent a confirmation link to {email}. Open it to activate your account, then sign in.
            </p>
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
              {mode !== "forgot" && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-md bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
              >
                {mode === "signin"
                  ? "Sign In"
                  : mode === "signup"
                    ? "Create Account"
                    : "Send Reset Link"}
              </button>
            </form>

            <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
              {mode === "signin" ? (
                <>
                  <button type="button" onClick={() => setMode("signup")} className="hover:text-primary">
                    Create account
                  </button>
                  <button type="button" onClick={() => setMode("forgot")} className="hover:text-primary">
                    Forgot password?
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => setMode("signin")} className="hover:text-primary">
                  Back to sign in
                </button>
              )}
            </div>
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
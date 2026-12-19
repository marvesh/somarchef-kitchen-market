import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { loginAdmin, readAdminSession, saveAdminSession } from "@/lib/backend-admin";
import { LOGO_URL } from "@/lib/store";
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
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [password, setPassword] = useState("");
  useEffect(() => {
    if (admin && readAdminSession()) navigate({ to: "/admin", replace: true });
  }, [admin, navigate]);
  async function signInAdminWithPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    try {
      const email = adminEmail.trim().toLowerCase();
      const accessToken = await loginAdmin(email, password);
      saveAdminSession({ accessToken, email });
      await navigate({ to: "/admin", replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm rounded-lg border border-border bg-card p-8 text-center">
        <img src={LOGO_URL} alt="Somarchef" className="mx-auto h-16 w-24 object-contain" />
        <p className="mt-5 text-xs uppercase text-primary">
          {admin ? "Admin access" : "Customer sign-in paused"}
        </p>
        <h1 className="mt-3 text-4xl">Welcome to Somarchef</h1>
        <p className="my-5 text-sm leading-relaxed text-muted-foreground">
          {admin
            ? "Sign in to the dashboard with your admin email and password."
            : "Customer access will return when secure email verification is available."}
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
            <p className="text-center text-xs text-muted-foreground">
              For password help, contact the backend administrator.
            </p>
          </form>
        ) : (
          <p role="status" className="text-sm leading-relaxed text-muted-foreground">
            Customer sign-in is temporarily unavailable while secure email verification is being
            added.
          </p>
        )}
        <Link to="/" className="mt-8 inline-block text-sm text-primary">
          ← Back to the store
        </Link>
      </div>
    </div>
  );
}

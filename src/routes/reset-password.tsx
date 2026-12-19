import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Password help — Somarchef" },
      { name: "description", content: "Contact Somarchef for admin password assistance." },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <h1 className="text-3xl font-semibold text-primary">Password assistance</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
        Admin password resets are not available through the API yet. Contact the backend
        administrator for help.
      </p>
      <Button asChild className="mt-8">
        <Link to="/auth" search={{ mode: "admin" }}>
          Return to admin sign in
        </Link>
      </Button>
    </main>
  );
}

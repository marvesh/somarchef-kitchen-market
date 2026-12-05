import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ShopLayout } from "@/components/ShopLayout";
import { Button } from "@/components/ui/button";
import { getCustomerProfile, saveCustomerProfile } from "@/lib/profile.functions";
const profileQuery = queryOptions({ queryKey: ["customer-profile"], queryFn: () => getCustomerProfile() });
export const Route = createFileRoute("/_authenticated/account")({ loader: ({ context }) => context.queryClient.ensureQueryData(profileQuery), head: () => ({ meta: [{ title: "My Account — Somarchef" }, { name: "description", content: "Manage your Somarchef customer contact details." }, { property: "og:title", content: "My Account — Somarchef" }, { property: "og:description", content: "Your customer contact details at Somarchef." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: Account });
function Account() {
 const { data } = useSuspenseQuery(profileQuery); const queryClient = useQueryClient(); const [name, setName] = useState(data.display_name); const [phone, setPhone] = useState(data.phone); const [saving, setSaving] = useState(false);
 async function save(e: React.FormEvent) { e.preventDefault(); setSaving(true); try { await saveCustomerProfile({ data: { display_name: name, phone } }); await queryClient.invalidateQueries({ queryKey: ["customer-profile"] }); toast.success("Your details have been saved."); } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save your details."); } finally { setSaving(false); } }
 return <ShopLayout><main className="mx-auto max-w-7xl px-4 py-14 sm:px-8"><p className="text-xs uppercase text-primary">Welcome back</p><h1 className="mt-3 text-5xl">My account</h1><form onSubmit={save} className="mt-10 max-w-lg space-y-5"><label className="block text-sm">Email<input readOnly value={data.email} className="mt-2 block w-full rounded-md border border-input bg-secondary px-3 py-3 text-muted-foreground" /></label><label className="block text-sm">Full name<input required autoComplete="name" value={name} maxLength={120} onChange={e => setName(e.target.value)} className="mt-2 block w-full rounded-md border border-input bg-background px-3 py-3" /></label><label className="block text-sm">Phone number<input type="tel" required autoComplete="tel" maxLength={40} value={phone} onChange={e => setPhone(e.target.value)} className="mt-2 block w-full rounded-md border border-input bg-background px-3 py-3" /></label><Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save details"}</Button></form></main></ShopLayout>;
}

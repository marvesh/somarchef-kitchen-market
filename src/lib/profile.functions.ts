import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
export const getCustomerProfile = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
 const { data, error } = await context.supabase.from("profiles").select("display_name, phone").eq("id", context.userId).maybeSingle();
 if (error) throw new Error(error.message);
 return { display_name: data?.display_name ?? "", phone: data?.phone ?? "", email: typeof context.claims["email"] === "string" ? context.claims["email"] : "" };
});
export const saveCustomerProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: { display_name: string; phone: string }) => {
 if (!input.display_name.trim()) throw new Error("Please enter your name.");
 if (!input.phone.trim()) throw new Error("Please enter your phone number.");
 if (input.display_name.length > 120 || input.phone.length > 40) throw new Error("Please shorten your name or phone number.");
 return input;
}).handler(async ({ context, data }) => {
 const { error } = await context.supabase.from("profiles").upsert({ id: context.userId, display_name: data.display_name.trim(), phone: data.phone.trim() });
 if (error) throw new Error(error.message);
 return { ok: true };
});

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { apiOrderSchema } from "./backend-contract";
export const getCustomerProfile = createServerFn({ method: "GET" }).handler(async () => {
 const { requireBackendSession, backendRequest } = await import("./backend.server"); const session = await requireBackendSession();
 const orders = z.array(apiOrderSchema).parse(await backendRequest("/order-request", {}, session.token)).sort((a,b) => b.created_at.localeCompare(a.created_at));
 return { email: session.email, display_name: orders[0]?.full_name ?? "", phone: orders[0]?.phone_number ?? "" };
});

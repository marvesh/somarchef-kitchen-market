import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
export const signInBackend = createServerFn({ method: "POST" }).inputValidator((input: unknown) => z.object({ email: z.string().trim().email().max(254), admin: z.boolean(), password: z.string().max(256).optional() }).superRefine((v, ctx) => { if (v.admin && !v.password) ctx.addIssue({ code: "custom", message: "Enter your admin password.", path: ["password"] }); }).parse(input)).handler(async ({ data }) => {
  const { loginBackend } = await import("./backend.server"); return loginBackend(data);
});
export const getBackendSession = createServerFn({ method: "GET" }).handler(async () => {
  const { backendSession } = await import("./backend.server"); const session = await backendSession();
  if (!session.data.token || !session.data.expiresAt || session.data.expiresAt <= Date.now()) return { email: null, isAdmin: false };
  return { email: session.data.email ?? null, isAdmin: session.data.admin === true };
});
export const signOutBackend = createServerFn({ method: "POST" }).handler(async () => {
  const { backendSession } = await import("./backend.server"); await (await backendSession()).clear(); return { ok: true };
});

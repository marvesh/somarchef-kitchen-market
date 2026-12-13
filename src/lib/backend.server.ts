import { useSession, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { BACKEND_URL } from "./backend-contract";
type BackendSession = { token: string; email: string; admin: boolean; expiresAt: number };
export async function backendSession() {
  const password = process.env["SOMARCHEF_SESSION_SECRET"];
  if (!password) throw new Error("Sign-in is not configured yet.");
  setResponseHeader("Cache-Control", "private, no-store");
  return useSession<BackendSession>({ name: "somarchef-backend-session", password, maxAge: 60 * 60 * 24, cookie: { httpOnly: true, secure: true, sameSite: "none", path: "/" } });
}
export async function requireBackendSession(admin = false) {
  const session = await backendSession();
  if (!session.data.token || !session.data.email || !session.data.expiresAt || session.data.expiresAt <= Date.now()) throw new Error("Please sign in again.");
  if (admin && session.data.admin !== true) throw new Error("Admin access required. Sign in with your admin email and password.");
  return session.data as BackendSession;
}
export async function backendRequest(path: string, options: RequestInit = {}, token?: string): Promise<unknown> {
  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let response: Response;
  try { response = await fetch(BACKEND_URL + path, { ...options, headers, redirect: "error", signal: AbortSignal.timeout(25000) }); }
  catch { throw new Error(options.method === "POST" && path === "/order-request" ? "The order response was interrupted. Check My account for your order before trying again." : "Could not reach Somarchef's backend. Please try again."); }
  if (!response.ok) {
    if (response.status === 401) throw new Error("Sign-in was rejected or expired. Check your details and sign in again.");
    if (response.status === 403) throw new Error("Your backend account does not have permission for this action.");
    if (response.status === 404) throw new Error("This record is no longer available.");
    if (response.status === 422 || response.status === 400) throw new Error("The backend could not accept these details. Check your entries and try again.");
    throw new Error("Somarchef's backend could not complete this request. Please try again.");
  }
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { throw new Error("The backend returned an unreadable response."); }
}
export async function loginBackend(data: { email: string; password?: string; admin: boolean }) {
  const result = z.object({ access_token: z.string().min(1).max(3000) }).parse(await backendRequest(data.admin ? "/auth/login-admin" : "/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data.admin ? { email: data.email, password: data.password } : { email: data.email }) }));
  // Claims only shorten session lifetime; authorization is verified by the backend, never by decoded roles.
  let expiresAt = Date.now() + 86400000;
  try { const part = result.access_token.split(".")[1]; if (part) { const claims = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))); if (typeof claims.exp === "number") expiresAt = Math.min(expiresAt, claims.exp * 1000); } } catch { /* Opaque backend tokens use the maximum session lifetime. */ }
  if (expiresAt <= Date.now()) throw new Error("The backend returned an expired session.");
  if (data.admin) await backendRequest("/order-request/admin/all", {}, result.access_token);
  // Clear any previous identity before storing the backend-issued login session.
  const session = await backendSession(); await session.clear();
  await session.update({ token: result.access_token, email: data.email, admin: data.admin, expiresAt });
  return { email: data.email, isAdmin: data.admin };
}

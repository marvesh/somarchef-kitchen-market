import { afterEach, describe, expect, it, vi } from "vitest";
import { loginAdmin, upsertBackendProduct } from "@/lib/backend-admin";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("FastAPI admin integration", () => {
  it("uses the password-based admin login and returns its bearer token", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ access_token: "admin-token", token_type: "bearer" }));
    vi.stubGlobal("fetch", fetchImpl);

    await expect(loginAdmin("owner@example.com", "password")).resolves.toBe("admin-token");

    expect(String(fetchImpl.mock.calls[0]?.[0])).toContain("/auth/login-admin");
    const options = fetchImpl.mock.calls[0]?.[1];
    expect(options?.method).toBe("POST");
    expect(JSON.parse(String(options?.body))).toEqual({
      email: "owner@example.com",
      password: "password",
    });
  });

  it("sends product changes as authenticated multipart form data", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse({
        id: 7,
        name: "Stock Pot",
        description: null,
        category: "pots",
        price: 42,
        stock_quantity: 5,
        image_url: null,
        created_at: "2026-12-13T10:00:00",
      }),
    );
    vi.stubGlobal("fetch", fetchImpl);

    await upsertBackendProduct(
      "admin-token",
      {
        name: "Stock Pot",
        description: "",
        category: "Pots",
        price: 42,
        stock_quantity: 5,
      },
      null,
    );

    const options = fetchImpl.mock.calls[0]?.[1];
    expect(options?.method).toBe("POST");
    expect(new Headers(options?.headers).get("Authorization")).toBe("Bearer admin-token");
    const body = options?.body;
    expect(body).toBeInstanceOf(FormData);
    if (!(body instanceof FormData)) throw new Error("Expected multipart product form data.");
    expect(body.get("stock_quantity")).toBe("5");
  });
});

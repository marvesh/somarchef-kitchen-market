import { describe, expect, it, vi } from "vitest";
import { fetchBackendProducts } from "@/lib/backend-products";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function backendProduct(id: number) {
  return {
    id,
    name: `Product ${id}`,
    description: null,
    price: 12.5,
    stock_quantity: 3,
    image_url: "https://images.example.test/product.jpg",
    category: "bakeware",
    created_at: "2026-12-13T10:00:00",
  };
}

describe("fetchBackendProducts", () => {
  it("maps backend products to the storefront model", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([backendProduct(42)]));

    const products = await fetchBackendProducts("https://api.example.test/", fetchImpl);

    expect(products).toEqual([
      {
        id: "42",
        name: "Product 42",
        description: "",
        price: 12.5,
        stock_quantity: 3,
        category: "Bakeware",
        image_url: "https://images.example.test/product.jpg",
        resolved_image_url: "https://images.example.test/product.jpg",
        is_sample: false,
        created_at: "2026-12-13T10:00:00",
      },
    ]);
    expect(String(fetchImpl.mock.calls[0]?.[0])).toBe(
      "https://api.example.test/products?skip=0&limit=100",
    );
  });

  it("fetches subsequent pages when the backend reaches its page limit", async () => {
    const firstPage = Array.from({ length: 100 }, (_, index) => backendProduct(index + 1));
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(firstPage))
      .mockResolvedValueOnce(jsonResponse([]));

    const products = await fetchBackendProducts("https://api.example.test", fetchImpl);

    expect(products).toHaveLength(100);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(String(fetchImpl.mock.calls[1]?.[0])).toBe(
      "https://api.example.test/products?skip=100&limit=100",
    );
  });

  it("surfaces API failures instead of silently returning an empty catalog", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({}, 503));

    await expect(fetchBackendProducts("https://api.example.test", fetchImpl)).rejects.toThrow(
      "HTTP 503",
    );
  });
});

import { describe, expect, it } from "vitest";
import { canAddProduct, MAX_PRODUCTS } from "@/lib/catalog-rules";

describe("Catalog upload limit", () => {
  it("allows the thirtieth product but not a thirty-first", () => {
    expect(MAX_PRODUCTS).toBe(30);
    expect(canAddProduct(29)).toBe(true);
    expect(canAddProduct(30)).toBe(false);
    expect(canAddProduct(31)).toBe(false);
  });
});
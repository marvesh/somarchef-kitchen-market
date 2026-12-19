import { describe, expect, it } from "vitest";
import { formatPrice } from "@/lib/store";

describe("formatPrice", () => {
  it("formats prices in Nigerian naira", () => {
    expect(formatPrice(1234.5)).toBe("₦1,234.50");
  });
});

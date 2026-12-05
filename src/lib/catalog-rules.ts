export const MAX_PRODUCTS = 30;

export function canAddProduct(count: number): boolean {
  return count < MAX_PRODUCTS;
}
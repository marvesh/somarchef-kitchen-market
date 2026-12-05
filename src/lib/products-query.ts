import { queryOptions } from "@tanstack/react-query";
import { getPublicProducts } from "@/lib/store.functions";
export const productsQueryOptions = queryOptions({ queryKey: ["public-products"], queryFn: () => getPublicProducts() });

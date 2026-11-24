import { queryOptions } from "@tanstack/react-query";
import { getProduct, listCategories, listProducts, type ProductFilters } from "./public-data.functions";

export const categoriesQuery = () => queryOptions({ queryKey: ["categories"], queryFn: () => listCategories(), staleTime: 300_000 });
export const productsQuery = (f: ProductFilters = {}) => queryOptions({ queryKey: ["products", f], queryFn: () => listProducts({ data: f }) });
export const productQuery = (slug: string) => queryOptions({ queryKey: ["product", slug], queryFn: () => getProduct({ data: { slug } }) });

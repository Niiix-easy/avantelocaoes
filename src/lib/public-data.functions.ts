import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"] & { categories?: { nome: string; slug: string } | null };

export const listCategories = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient().from("categories").select("*").eq("ativo", true).order("ordem");
  if (error) throw new Error(error.message);
  return data;
});

const filtersSchema = z.object({
  modalidade: z.enum(["locacao", "venda"]).optional(),
  categoria: z.string().max(60).optional(),
  estado: z.string().max(2).optional(),
  cidade: z.string().max(80).optional(),
  q: z.string().max(80).optional(),
});
export type ProductFilters = z.infer<typeof filtersSchema>;

export const listProducts = createServerFn({ method: "GET" })
  .validator((d: ProductFilters) => filtersSchema.parse(d))
  .handler(async ({ data: f }) => {
    const sb = publicClient();
    let query = sb.from("products").select("*, categories(nome, slug)").eq("publicado", true).order("created_at", { ascending: false });
    if (f.modalidade) query = query.in("modalidade", [f.modalidade, "ambos"]);
    if (f.estado) query = query.eq("estado", f.estado);
    if (f.cidade) query = query.ilike("cidade", `%${f.cidade}%`);
    if (f.q) query = query.ilike("titulo", `%${f.q}%`);
    if (f.categoria) {
      const { data: cat } = await sb.from("categories").select("id").eq("slug", f.categoria).maybeSingle();
      if (!cat) return [] as Product[];
      query = query.eq("category_id", cat.id);
    }
    const { data, error } = await query.limit(60);
    if (error) throw new Error(error.message);
    return data as Product[];
  });

export const getProduct = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => z.object({ slug: z.string().max(120) }).parse(d))
  .handler(async ({ data }) => {
    const { data: p, error } = await publicClient().from("products").select("*, categories(nome, slug)").eq("slug", data.slug).eq("publicado", true).maybeSingle();
    if (error) throw new Error(error.message);
    return p as Product | null;
  });

export type SiteSettings = Database["public"]["Tables"]["site_settings"]["Row"];

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient().from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error(error.message);
  return data as SiteSettings | null;
});

export const getAvailability = createServerFn({ method: "GET" })
  .validator((d: { productId: string }) => z.object({ productId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { data: n, error } = await publicClient().rpc("product_availability", { _product_id: data.productId });
    if (error) throw new Error(error.message);
    return n ?? 0;
  });

export const listSitemapSlugs = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await publicClient().from("products").select("slug, updated_at").eq("publicado", true).limit(5000);
  return data ?? [];
});

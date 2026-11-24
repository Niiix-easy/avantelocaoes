import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { categoriesQuery, productsQuery } from "@/lib/queries";
import type { ProductFilters } from "@/lib/public-data.functions";
import { EmptyState, ProductCard } from "./ProductCard";
import { cn } from "@/lib/utils";
import { CepSearch } from "./CepSearch";

export function Catalog({ filters, basePath }: { filters: ProductFilters; basePath: "/catalogo" | "/locacao" | "/venda" }) {
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const { data: items } = useSuspenseQuery(productsQuery(filters));
  const chip = (active: boolean) => cn("whitespace-nowrap capitalize rounded-full border px-3.5 py-1.5 text-sm transition-colors", active ? "border-accent bg-accent text-accent-foreground" : "bg-card hover:border-accent");
  return (
    <div className="space-y-8">
      <div className="flex gap-2 overflow-x-auto pb-2">
        <Link to={basePath} search={{ ...filters, categoria: undefined }} className={chip(!filters.categoria)}>Todas</Link>
        {cats.map((c) => (
          <Link key={c.id} to={basePath} search={{ ...filters, categoria: c.slug }} className={chip(filters.categoria === c.slug)}>{c.nome.replace("Container ", "")}</Link>
        ))}
      </div>
      <CepSearch basePath={basePath} filters={filters} />
      <p className="text-sm text-muted-foreground">{items.length} {items.length === 1 ? "container encontrado" : "containers encontrados"}</p>
      {items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : (
        <EmptyState title="Nenhum container encontrado" text="Não há anúncios publicados com esses filtros no momento. Envie uma solicitação e buscamos para você na nossa rede." />
      )}
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Catalog } from "@/components/site/Catalog";
import { PageHero, Section } from "@/components/site/PageHero";
import { SearchBar } from "@/components/site/forms";
import { categoriesQuery, productsQuery } from "@/lib/queries";
import { seo } from "@/lib/site";

const schema = z.object({
  modalidade: z.enum(["locacao", "venda"]).optional().catch(undefined),
  categoria: z.string().max(60).optional().catch(undefined),
  estado: z.string().max(2).optional().catch(undefined),
  cidade: z.string().max(80).optional().catch(undefined),
});

export const Route = createFileRoute("/catalogo")({
  validateSearch: schema,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => Promise.all([context.queryClient.ensureQueryData(categoriesQuery()), context.queryClient.ensureQueryData(productsQuery(deps))]),
  head: () => seo("Catálogo completo de containers", "Todos os containers disponíveis para locação e venda na Avante Locações, com filtros por tipo, cidade e estado."),
  component: () => {
    const search = Route.useSearch();
    return (
      <>
        <PageHero eyebrow="Catálogo" title="Catálogo completo" subtitle="Containers próprios e de fornecedores parceiros em todo o Brasil.">
          <div className="mt-8 max-w-5xl"><SearchBar /></div>
        </PageHero>
        <Section><Catalog filters={search} basePath="/catalogo" /></Section>
      </>
    );
  },
});

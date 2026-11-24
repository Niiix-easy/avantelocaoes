import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Catalog } from "@/components/site/Catalog";
import { PageHero, Section } from "@/components/site/PageHero";
import { categoriesQuery, productsQuery } from "@/lib/queries";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/venda")({
  validateSearch: z.object({ categoria: z.string().max(60).optional().catch(undefined) }),
  loaderDeps: ({ search }) => ({ modalidade: "venda" as const, categoria: search.categoria }),
  loader: ({ context, deps }) => Promise.all([context.queryClient.ensureQueryData(categoriesQuery()), context.queryClient.ensureQueryData(productsQuery(deps))]),
  head: () => seo("Containers à venda", "Compre containers marítimos, escritório, habitáveis e personalizados com a Avante Locações."),
  component: () => {
    const { categoria } = Route.useSearch();
    return (
      <>
        <PageHero eyebrow="Venda" title="Containers à venda" subtitle="Containers novos e seminovos, prontos ou personalizados para o seu projeto." />
        <Section><Catalog filters={{ modalidade: "venda", categoria }} basePath="/venda" /></Section>
      </>
    );
  },
});

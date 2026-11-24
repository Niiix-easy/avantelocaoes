import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Catalog } from "@/components/site/Catalog";
import { PageHero, Section } from "@/components/site/PageHero";
import { categoriesQuery, productsQuery } from "@/lib/queries";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/locacao")({
  validateSearch: z.object({ categoria: z.string().max(60).optional().catch(undefined) }),
  loaderDeps: ({ search }) => ({ modalidade: "locacao" as const, categoria: search.categoria }),
  loader: ({ context, deps }) => Promise.all([context.queryClient.ensureQueryData(categoriesQuery()), context.queryClient.ensureQueryData(productsQuery(deps))]),
  head: () => seo("Containers para locação", "Locação mensal de containers escritório, almoxarifado, alojamento, sanitário e mais, com entrega em todo o Brasil."),
  component: () => {
    const { categoria } = Route.useSearch();
    return (
      <>
        <PageHero eyebrow="Locação" title="Containers para locação" subtitle="Soluções flexíveis para obras, operações temporárias e projetos sazonais." />
        <Section><Catalog filters={{ modalidade: "locacao", categoria }} basePath="/locacao" /></Section>
      </>
    );
  },
});

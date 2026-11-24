import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { QuoteForm } from "@/components/site/forms";
import { PageHero, Section } from "@/components/site/PageHero";
import { seo } from "@/lib/site";
export const Route = createFileRoute("/orcamento")({
  validateSearch: z.object({ modalidade: z.enum(["locacao", "venda"]).optional().catch(undefined) }),
  head: () => seo("Solicitar orçamento", "Peça um orçamento de locação ou compra de containers com entrega em todo o Brasil."),
  component: () => {
    const { modalidade } = Route.useSearch();
    return (<><PageHero eyebrow="Orçamento" title="Solicite seu orçamento" subtitle="Conte o que você precisa. Retornamos com uma proposta com valores, frete e prazos." /><Section><div className="max-w-4xl"><QuoteForm defaultModalidade={modalidade} /></div></Section></>);
  },
});

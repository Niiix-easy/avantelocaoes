import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHero, Section, SectionTitle } from "@/components/site/PageHero";
import { seo } from "@/lib/site";
const flows = {
  "Modalidade A — Orçamento": ["Escolha o container ou descreva sua necessidade.", "Envie a solicitação com local de entrega e período.", "Nossa equipe analisa estoque próprio e de parceiros.", "Você recebe uma proposta com valores, frete e prazos.", "Aprovando, o contrato é gerado e a entrega agendada."],
  "Modalidade B — Contratação direta": ["Escolha um container com contratação direta disponível.", "Confirme período, endereço e dados de faturamento.", "Assine o contrato digital.", "Efetue o pagamento pelos meios disponíveis.", "Acompanhe a entrega pela área do cliente."],
};
export const Route = createFileRoute("/como-funciona")({
  head: () => seo("Como funciona", "Entenda como solicitar orçamento ou contratar containers diretamente na Avante Locações."),
  component: () => (
    <>
      <PageHero eyebrow="Como funciona" title="Contratação híbrida, simples e transparente" subtitle="Solicite um orçamento personalizado ou contrate direto quando o produto e as condições permitirem." />
      <Section>
        <div className="grid gap-8 lg:grid-cols-2">
          {Object.entries(flows).map(([t, s]) => (
            <div key={t} className="rounded-lg border bg-card p-7 shadow-card">
              <SectionTitle title={t} />
              <ol className="space-y-4">
                {s.map((step, i) => <li key={i} className="flex gap-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-accent font-display font-bold text-accent-foreground">{i + 1}</span><span className="pt-1">{step}</span></li>)}
              </ol>
            </div>
          ))}
        </div>
        <div className="mt-10 flex gap-3"><Button asChild variant="cta" size="lg"><Link to="/catalogo">Ver catálogo</Link></Button><Button asChild variant="outline" size="lg"><Link to="/orcamento">Solicitar orçamento</Link></Button></div>
      </Section>
    </>
  ),
});

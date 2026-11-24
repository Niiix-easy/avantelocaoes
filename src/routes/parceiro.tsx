import { createFileRoute } from "@tanstack/react-router";
import { BarChart3, Globe2, ShieldCheck } from "lucide-react";
import { PartnerForm } from "@/components/site/forms";
import { PageHero, Section } from "@/components/site/PageHero";
import { seo } from "@/lib/site";
export const Route = createFileRoute("/parceiro")({
  head: () => seo("Seja um parceiro", "Cadastre sua empresa como fornecedor parceiro e anuncie seus containers para clientes em todo o Brasil."),
  component: () => (
    <>
      <PageHero eyebrow="Fornecedores" title="Seja um fornecedor parceiro" subtitle="Anuncie seus containers no marketplace da Avante e alcance novos clientes em todo o país." />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div className="space-y-6">
            {[[Globe2, "Alcance nacional", "Seus containers visíveis para clientes de todas as regiões."], [BarChart3, "Gestão completa", "Estoque, pedidos, contratos e repasses em um painel."], [ShieldCheck, "Homologação", "Processo de análise garante qualidade e confiança para todos."]].map(([I, t, d]) => {
              const Icon = I as typeof Globe2;
              return <div key={t as string} className="flex gap-4"><Icon className="h-7 w-7 shrink-0 text-accent" /><div><h3 className="text-xl font-semibold text-primary">{t as string}</h3><p className="text-muted-foreground">{d as string}</p></div></div>;
            })}
          </div>
          <PartnerForm />
        </div>
      </Section>
    </>
  ),
});

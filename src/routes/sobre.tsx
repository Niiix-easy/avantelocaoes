import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, Eye, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero, Section, SectionTitle } from "@/components/site/PageHero";
import { COMPANY, seo } from "@/lib/site";
export const Route = createFileRoute("/sobre")({
  head: () => seo("Sobre a Avante", "Conheça a Avante Locações: sede em Sinop – MT, atendimento nacional em locação e venda de containers."),
  component: () => (
    <>
      <PageHero eyebrow="Sobre nós" title="Solidez de Mato Grosso, alcance nacional" subtitle={`Com sede em ${COMPANY.cidade} – ${COMPANY.estado}, a Avante Locações conecta empresas, obras, agronegócio e pessoas físicas ao container certo, em qualquer região do Brasil.`} />
      <Section>
        <div className="grid gap-6 md:grid-cols-3">
          {[[Target, "Missão", "Facilitar o acesso a containers com agilidade, transparência e atendimento próximo."], [Eye, "Visão", "Ser referência nacional em locação e venda de containers por meio de uma plataforma digital completa."], [Compass, "Valores", "Confiança, solidez, organização, tecnologia e compromisso com cada projeto."]].map(([I, t, d]) => {
            const Icon = I as typeof Target;
            return <div key={t as string} className="rounded-lg border bg-card p-7 shadow-card"><Icon className="h-8 w-8 text-accent" /><h2 className="mt-4 text-2xl font-semibold text-primary">{t as string}</h2><p className="mt-2 text-muted-foreground">{d as string}</p></div>;
          })}
        </div>
      </Section>
      <Section muted>
        <SectionTitle eyebrow="Modelo de negócio" title="Operação própria + rede de parceiros" subtitle="Combinamos estoque próprio com fornecedores homologados em todo o país, formando um marketplace nacional com gestão digital de orçamentos, contratos e logística." />
        <Button asChild variant="cta" size="lg"><Link to="/orcamento">Fale com a Avante</Link></Button>
      </Section>
    </>
  ),
});

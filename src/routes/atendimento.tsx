import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Handshake, Mail, UserRound } from "lucide-react";
import { PageHero, Section } from "@/components/site/PageHero";
import { FaqList } from "@/components/site/FaqList";
import { seo } from "@/lib/site";
const items = [
  { to: "/orcamento", i: FileText, t: "Solicitar orçamento", d: "Peça uma proposta para locação ou compra." },
  { to: "/auth", i: UserRound, t: "Área do cliente", d: "Acompanhe suas solicitações." },
  { to: "/parceiro", i: Handshake, t: "Sou fornecedor", d: "Cadastre-se como parceiro." },
  { to: "/contato", i: Mail, t: "Outros assuntos", d: "Envie uma mensagem para nossa equipe." },
] as const;
export const Route = createFileRoute("/atendimento")({
  head: () => seo("Central de atendimento", "Escolha o canal certo para falar com a Avante Locações: orçamento, área do cliente, parceiros e contato."),
  component: () => (
    <>
      <PageHero eyebrow="Atendimento" title="Como podemos ajudar?" />
      <Section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((x) => <Link key={x.to} to={x.to} className="rounded-lg border bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:border-accent"><x.i className="h-7 w-7 text-accent" /><h2 className="mt-3 text-xl font-semibold text-primary">{x.t}</h2><p className="text-sm text-muted-foreground">{x.d}</p></Link>)}
        </div>
        <div className="mt-14 max-w-3xl"><FaqList /></div>
      </Section>
    </>
  ),
});

import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Building2, ClipboardList, FileSignature, Handshake, MapPinned, ShieldCheck, Timer, Truck, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/hero-containers.jpg";
import { SearchBar } from "@/components/site/forms";
import { Section, SectionTitle } from "@/components/site/PageHero";
import { EmptyState, ProductCard } from "@/components/site/ProductCard";
import { FaqList } from "@/components/site/FaqList";
import { categoriesQuery, productsQuery } from "@/lib/queries";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => seo("Locação e venda de containers em todo o Brasil", "Encontre o container ideal para seu projeto: escritório, almoxarifado, alojamento, marítimo e mais. Locação e venda para empresas, obras e agronegócio."),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(categoriesQuery()),
    context.queryClient.ensureQueryData(productsQuery({ modalidade: "locacao" })),
    context.queryClient.ensureQueryData(productsQuery({ modalidade: "venda" })),
  ]),
  component: Index,
});

const steps = [
  { i: ClipboardList, t: "Escolha", d: "Busque por tipo, cidade ou modalidade no catálogo." },
  { i: FileSignature, t: "Orçamento ou contratação", d: "Solicite proposta ou contrate direto quando disponível." },
  { i: Truck, t: "Entrega", d: "Planejamos a logística até o seu endereço." },
  { i: Wrench, t: "Suporte", d: "Acompanhamento, manutenção e retirada ao final." },
];
const perks = [
  { i: MapPinned, t: "Atendimento nacional", d: "Sede em Sinop – MT e rede de parceiros em todas as regiões." },
  { i: ShieldCheck, t: "Contratos digitais", d: "Propostas, contratos e documentos organizados em um só lugar." },
  { i: Timer, t: "Agilidade", d: "Resposta rápida e processo simples do orçamento à entrega." },
  { i: Building2, t: "Para todo projeto", d: "Obras, indústria, agronegócio, comércio, eventos e pessoas físicas." },
];

function Index() {
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const { data: loc } = useSuspenseQuery(productsQuery({ modalidade: "locacao" }));
  const { data: venda } = useSuspenseQuery(productsQuery({ modalidade: "venda" }));
  return (
    <>
      <section className="relative overflow-hidden bg-hero text-hero-foreground">
        <img src={hero} alt="Pátio com containers marítimos e containers escritório ao pôr do sol" width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 hero-overlay" />
        <div className="container-page relative flex min-h-[620px] flex-col justify-center py-20">
          <div className="max-w-3xl animate-rise">
            <p className="eyebrow mb-4">Locação · Venda · Marketplace nacional</p>
            <h1 className="text-5xl font-bold uppercase leading-[0.95] md:text-7xl">Encontre o container ideal para seu projeto</h1>
            <p className="mt-6 max-w-2xl text-lg text-hero-foreground/80">Locação e venda de containers com soluções para empresas, obras, agronegócio e pessoas físicas em todo o Brasil.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="cta" size="xl"><Link to="/catalogo">Encontrar container <ArrowRight /></Link></Button>
              <Button asChild variant="hero-outline" size="xl"><Link to="/orcamento">Solicitar orçamento</Link></Button>
            </div>
          </div>
          <div className="mt-12 max-w-5xl animate-rise [animation-delay:200ms]"><SearchBar /></div>
        </div>
      </section>

      <Section>
        <SectionTitle eyebrow="Categorias" title="Categorias em destaque" subtitle="Containers para cada tipo de operação." />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {cats.slice(0, 8).map((c) => (
            <Link key={c.id} to="/catalogo" search={{ categoria: c.slug }} className="group relative overflow-hidden rounded-lg border bg-card p-5 shadow-card transition-all hover:-translate-y-1 hover:border-accent">
              <span className="absolute inset-x-0 top-0 h-1 bg-accent opacity-0 transition-opacity group-hover:opacity-100" />
              <h3 className="text-xl font-semibold capitalize text-primary">{c.nome.replace("Container ", "")}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.descricao}</p>
            </Link>
          ))}
        </div>
        <Button asChild variant="link" className="mt-4 px-0"><Link to="/categorias">Ver todas as categorias <ArrowRight /></Link></Button>
      </Section>

      <Section muted>
        <SectionTitle eyebrow="Locação" title="Ofertas de locação" />
        {loc.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{loc.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}</div>
          : <EmptyState title="Catálogo em preparação" text="Ainda não há containers publicados para locação. Envie sua necessidade e retornamos com as opções disponíveis." />}
      </Section>

      <Section>
        <SectionTitle eyebrow="Venda" title="Containers à venda" />
        {venda.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{venda.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}</div>
          : <EmptyState title="Nenhum container à venda publicado" text="Diga o modelo que procura e nossa equipe busca as melhores opções em estoque próprio e de parceiros." />}
      </Section>

      <section className="bg-primary py-20 text-primary-foreground">
        <div className="container-page">
          <p className="eyebrow mb-2">Como funciona</p>
          <h2 className="mb-12 text-4xl font-bold uppercase">Do orçamento à entrega, sem complicação</h2>
          <div className="grid gap-8 md:grid-cols-4">
            {steps.map((s, idx) => (
              <div key={s.t} className="relative">
                <span className="font-display text-6xl font-bold text-accent/30">0{idx + 1}</span>
                <s.i className="mt-2 h-7 w-7 text-accent" />
                <h3 className="mt-3 text-2xl font-semibold">{s.t}</h3>
                <p className="mt-1 text-primary-foreground/70">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Section>
        <SectionTitle eyebrow="Vantagens" title="Por que a Avante" />
        <div className="grid gap-5 md:grid-cols-4">
          {perks.map((p) => (
            <div key={p.t} className="rounded-lg border bg-card p-6 shadow-card">
              <p.i className="h-8 w-8 text-accent" />
              <h3 className="mt-4 text-xl font-semibold text-primary">{p.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.d}</p>
            </div>
          ))}
        </div>
      </Section>

      <section className="relative overflow-hidden bg-accent py-16 text-accent-foreground">
        <div className="container-page flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <Handshake className="h-10 w-10" />
            <h2 className="mt-3 text-4xl font-bold uppercase">Seja um fornecedor parceiro</h2>
            <p className="mt-2 max-w-xl text-accent-foreground/90">Tem containers disponíveis? Anuncie na Avante e alcance clientes em todo o Brasil.</p>
          </div>
          <Button asChild size="xl" className="bg-primary text-primary-foreground hover:bg-primary/90"><Link to="/parceiro">Quero ser parceiro <ArrowRight /></Link></Button>
        </div>
      </section>

      <Section muted>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <SectionTitle eyebrow="Dúvidas" title="Perguntas frequentes" subtitle="Não encontrou sua resposta? Fale com nosso atendimento." />
          <FaqList limit={4} />
        </div>
      </Section>
    </>
  );
}

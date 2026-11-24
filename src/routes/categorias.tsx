import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { PageHero, Section } from "@/components/site/PageHero";
import { categoriesQuery } from "@/lib/queries";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/categorias")({
  loader: ({ context }) => context.queryClient.ensureQueryData(categoriesQuery()),
  head: () => seo("Categorias de containers", "Escritório, almoxarifado, depósito, alojamento, sanitário, vestiário, refeitório, guarita, marítimo, habitável e mais."),
  component: () => {
    const { data } = useSuspenseQuery(categoriesQuery());
    return (
      <>
        <PageHero eyebrow="Categorias" title="Um container para cada operação" />
        <Section>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((c, i) => (
              <Link key={c.id} to="/catalogo" search={{ categoria: c.slug }} className="group flex items-start gap-4 rounded-lg border bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:border-accent">
                <span className="font-display text-3xl font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
                <div className="flex-1">
                  <h2 className="text-2xl font-semibold text-primary">{c.nome}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{c.descricao}</p>
                </div>
                <ArrowRight className="mt-2 h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-accent" />
              </Link>
            ))}
          </div>
        </Section>
      </>
    );
  },
});

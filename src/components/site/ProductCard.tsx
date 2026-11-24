import { Link } from "@tanstack/react-router";
import { Box, MapPin, PackageOpen } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { brl, MODALIDADE_LABEL } from "@/lib/site";
import type { Product } from "@/lib/public-data.functions";

export function ProductCard({ p }: { p: Product }) {
  const loc = brl(p.preco_locacao_mensal); const venda = brl(p.preco_venda);
  return (
    <Link to="/produto/$slug" params={{ slug: p.slug }} className="group flex flex-col overflow-hidden rounded-lg border bg-card shadow-card transition-all hover:-translate-y-1">
      <div className="relative aspect-[4/3] bg-secondary">
        {p.imagem_url ? <img src={p.imagem_url} alt={p.titulo} loading="lazy" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-muted-foreground"><Box className="h-12 w-12" /></div>}
        <Badge className="absolute left-3 top-3 bg-accent text-accent-foreground">{MODALIDADE_LABEL[p.modalidade]}</Badge>
        <Badge variant="secondary" className="absolute right-3 top-3">{p.partner_id ? "Parceiro" : "Avante"}</Badge>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        {p.categories?.nome && <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{p.categories.nome}</span>}
        <h3 className="text-xl font-semibold text-primary group-hover:text-accent">{p.titulo}</h3>
        {(p.cidade || p.estado) && <p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{[p.cidade, p.estado].filter(Boolean).join(" – ")}</p>}
        <div className="mt-auto pt-2 text-sm">
          {loc && <p><span className="font-display text-lg font-bold text-primary">{loc}</span> <span className="text-muted-foreground">/mês</span></p>}
          {venda && <p><span className="font-display text-lg font-bold text-primary">{venda}</span> <span className="text-muted-foreground">venda</span></p>}
          {!loc && !venda && <p className="font-medium text-accent">Preço sob consulta</p>}
        </div>
      </div>
    </Link>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed bg-card p-10 text-center">
      <PackageOpen className="mx-auto h-10 w-10 text-accent" />
      <h3 className="mt-3 text-2xl font-semibold text-primary">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">{text}</p>
      <div className="mt-5">{action ?? <Button asChild variant="cta"><Link to="/orcamento">Solicitar orçamento</Link></Button>}</div>
    </div>
  );
}

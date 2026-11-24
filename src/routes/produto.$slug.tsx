import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Box, MapPin, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QuoteForm } from "@/components/site/forms";
import { Section } from "@/components/site/PageHero";
import { productQuery } from "@/lib/queries";
import { ProductExtras } from "@/components/site/ProductExtras";
import { brl, MODALIDADE_LABEL } from "@/lib/site";

export const Route = createFileRoute("/produto/$slug")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(productQuery(params.slug));
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${loaderData.titulo} | Avante Locações` : "Container | Avante Locações";
    const d = loaderData?.descricao?.slice(0, 155) ?? "Detalhes do container na Avante Locações.";
    const meta = [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "product" }, { name: "twitter:card", content: "summary_large_image" }];
    if (loaderData?.imagem_url?.startsWith("https://")) meta.push({ property: "og:image", content: loaderData.imagem_url }, { name: "twitter:image", content: loaderData.imagem_url });
    return { meta };
  },
  notFoundComponent: () => (
    <Section><div className="text-center"><h1 className="text-4xl font-bold text-primary">Container não encontrado</h1><p className="mt-2 text-muted-foreground">Este anúncio não existe ou não está mais disponível.</p><Button asChild variant="cta" className="mt-6"><Link to="/catalogo">Ver catálogo</Link></Button></div></Section>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: p } = useSuspenseQuery(productQuery(slug));
  if (!p) return null;
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ title: p.titulo, url }).catch(() => {});
    else { await navigator.clipboard.writeText(url); toast.success("Link copiado"); }
  };
  const specs = [["Categoria", p.categories?.nome], ["Modalidade", MODALIDADE_LABEL[p.modalidade]], ["Tamanho", p.tamanho], ["Condição", p.condicao], ["Localização", [p.cidade, p.estado].filter(Boolean).join(" – ")]].filter(([, v]) => v);
  return (
    <Section>
      <nav className="mb-6 text-sm text-muted-foreground"><Link to="/catalogo" className="hover:text-accent">Catálogo</Link> / {p.titulo}</nav>
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <div className="aspect-[4/3] overflow-hidden rounded-lg bg-secondary">
            {p.imagem_url ? <img src={p.imagem_url} alt={p.titulo} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-muted-foreground"><Box className="h-16 w-16" /></div>}
          </div>
          <div>
            <h2 className="mb-2 text-2xl font-semibold text-primary">Descrição</h2>
            <p className="whitespace-pre-line text-muted-foreground">{p.descricao || "Descrição não informada."}</p>
          </div>
        </div>
        <div className="space-y-6">
          <div>
            <Badge className="bg-accent text-accent-foreground">{MODALIDADE_LABEL[p.modalidade]}</Badge> <Badge variant="secondary">{p.partner_id ? "Anúncio de parceiro" : "Anúncio Avante"}</Badge>
            <h1 className="mt-3 text-4xl font-bold uppercase text-primary">{p.titulo}</h1>
            {(p.cidade || p.estado) && <p className="mt-2 flex items-center gap-1 text-muted-foreground"><MapPin className="h-4 w-4" />{[p.cidade, p.estado].filter(Boolean).join(" – ")}</p>}
          </div>
          <div className="rounded-lg border bg-secondary p-5">
            {brl(p.preco_locacao_mensal) && <p className="font-display text-3xl font-bold text-primary">{brl(p.preco_locacao_mensal)} <span className="text-base font-normal text-muted-foreground">/mês</span></p>}
            {brl(p.preco_venda) && <p className="font-display text-3xl font-bold text-primary">{brl(p.preco_venda)} <span className="text-base font-normal text-muted-foreground">venda</span></p>}
            {!p.preco_locacao_mensal && !p.preco_venda && <p className="font-display text-2xl font-bold text-accent">Preço sob consulta</p>}
            <p className="mt-1 text-xs text-muted-foreground">Frete e condições finais informados na proposta.</p>
          </div>
          <dl className="divide-y rounded-lg border">
            {specs.map(([k, v]) => <div key={k} className="flex justify-between px-4 py-2.5 text-sm"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>)}
          </dl>
          <ProductExtras p={p} />
          <Button variant="outline" onClick={share}><Share2 />Compartilhar</Button>
        </div>
      </div>
      <div className="mt-14">
        <h2 className="mb-4 text-3xl font-bold uppercase text-primary">Solicitar orçamento deste container</h2>
        <QuoteForm productId={p.id} defaultTipo={p.categories?.nome} defaultModalidade={p.modalidade} />
      </div>
    </Section>
  );
}

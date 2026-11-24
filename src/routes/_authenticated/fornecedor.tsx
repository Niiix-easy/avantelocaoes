import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { db, ResourceManager } from "@/components/admin/ResourceManager";
import { MODULES } from "@/components/admin/modules";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/fornecedor")({
  head: () => ({ meta: [{ title: "Portal do fornecedor | Avante Locações" }, { name: "robots", content: "noindex" }] }),
  component: SupplierPortal,
});

const pick = (id: string, drop: string[]) => MODULES.find((m) => m.id === id)!.fields.filter((f) => !drop.includes(f.name));

function SupplierPortal() {
  const { user, loading } = useAuth();
  const { data: partner, isLoading } = useQuery({ enabled: !!user, queryKey: ["my-partner", user?.id], queryFn: async () =>
    (await db.from("partners").select("*").eq("user_id", user!.id).eq("ativo", true).maybeSingle()).data as { id: string; razao_social: string; comissao_percent: number } | null });
  if (loading || isLoading) return <div className="container-page py-20 text-muted-foreground">Carregando…</div>;
  if (!partner) return (
    <div className="container-page py-20 text-center">
      <h1 className="text-3xl font-bold uppercase text-primary">Portal do fornecedor</h1>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">Sua conta ainda não está vinculada a um fornecedor aprovado. Envie seu cadastro e aguarde a aprovação, usando o mesmo e-mail desta conta.</p>
      <Button asChild variant="cta" className="mt-6"><Link to="/parceiro">Quero ser parceiro</Link></Button>
    </div>
  );
  const scope = { partner_id: partner.id };
  return (
    <div className="container-page py-10">
      <p className="eyebrow">Portal do fornecedor</p>
      <h1 className="text-4xl font-bold uppercase text-primary">{partner.razao_social}</h1>
      <p className="mb-8 text-sm text-muted-foreground">Comissão da plataforma: {partner.comissao_percent}% · Anúncios novos ficam em rascunho até a aprovação da Avante.</p>
      <Tabs defaultValue="anuncios">
        <TabsList className="flex-wrap"><TabsTrigger value="anuncios">Meus anúncios</TabsTrigger><TabsTrigger value="unidades">Estoque</TabsTrigger><TabsTrigger value="pedidos">Pedidos</TabsTrigger><TabsTrigger value="comissoes">Repasses</TabsTrigger></TabsList>
        <TabsContent value="anuncios" className="mt-4"><ResourceManager table="products" title="Meus anúncios" scope={scope} fields={pick("produtos", ["partner_id", "publicado"]).concat({ name: "publicado", label: "Publicado (aprovação Avante)", type: "bool", hideInList: false })} defaults={{ modalidade: "locacao" }} /></TabsContent>
        <TabsContent value="unidades" className="mt-4"><ResourceManager table="container_units" title="Minhas unidades" scope={scope} fields={pick("unidades", ["partner_id"])} defaults={{ status: "disponivel" }} /></TabsContent>
        <TabsContent value="pedidos" className="mt-4"><ResourceManager table="orders" title="Pedidos com meus containers" scope={scope} readOnly fields={pick("pedidos", ["partner_id", "cliente_id"])} /></TabsContent>
        <TabsContent value="comissoes" className="mt-4"><ResourceManager table="commissions" title="Comissões e repasses" scope={scope} readOnly fields={pick("comissoes", ["partner_id"])} /></TabsContent>
      </Tabs>
    </div>
  );
}

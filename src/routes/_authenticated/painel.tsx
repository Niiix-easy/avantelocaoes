import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, LogOut, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { categoriesQuery } from "@/lib/queries";
import { brl, MODALIDADE_LABEL, UFS } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({ meta: [{ title: "Minha conta | Avante Locações" }, { name: "robots", content: "noindex" }] }),
  component: Painel,
});

const selectCls = "flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm";
const QUOTE_STATUS = ["novo", "em_analise", "proposta_enviada", "aprovado", "recusado", "cancelado"];
const PARTNER_STATUS = ["em_analise", "aprovado", "reprovado"];
const label = (s: string) => s.replace(/_/g, " ");
const date = (s: string) => new Date(s).toLocaleDateString("pt-BR");

function Painel() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const logout = async () => { await supabase.auth.signOut(); navigate({ to: "/" }); };
  if (loading) return <div className="container-page py-20 text-muted-foreground">Carregando…</div>;
  return (
    <div className="container-page py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">{isAdmin ? "Painel administrativo" : "Área do cliente"}</p>
          <h1 className="text-4xl font-bold uppercase text-primary">Olá{user?.user_metadata?.["nome"] ? `, ${user.user_metadata["nome"]}` : ""}</h1>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
        <Button variant="outline" onClick={logout}><LogOut />Sair</Button>
      </div>
      {isAdmin ? <AdminPanel /> : <ClientPanel userId={user!.id} />}
    </div>
  );
}

function ClientPanel({ userId }: { userId: string }) {
  const { data = [], isLoading } = useQuery({ queryKey: ["my-quotes", userId], queryFn: async () => {
    const { data, error } = await supabase.from("quote_requests").select("*").eq("user_id", userId).order("created_at", { ascending: false });
    if (error) throw error; return data;
  } });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h2 className="text-2xl font-semibold text-primary">Minhas solicitações</h2><Button asChild variant="cta"><Link to="/orcamento"><Plus />Novo orçamento</Link></Button></div>
      {isLoading ? <p className="text-muted-foreground">Carregando…</p> : data.length === 0 ? <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">Você ainda não enviou solicitações estando conectado.</p> : (
        <div className="grid gap-3">{data.map((q) => (
          <div key={q.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card p-4 shadow-card">
            <div><p className="font-semibold text-primary">{q.tipo_container ?? "Container"} · {MODALIDADE_LABEL[q.modalidade]} · {q.quantidade} un.</p><p className="text-sm text-muted-foreground">{[q.cidade, q.estado].filter(Boolean).join(" – ")} · {date(q.created_at)}</p></div>
            <Badge variant="secondary" className="capitalize">{label(q.status)}</Badge>
          </div>
        ))}</div>
      )}
    </div>
  );
}

function useTable<T>(key: string, fn: () => PromiseLike<{ data: T[] | null; error: unknown }>) {
  return useQuery({ queryKey: ["admin", key], queryFn: async () => { const { data, error } = await fn(); if (error) throw error; return data ?? []; } });
}

function AdminPanel() {
  const quotes = useTable("quotes", () => supabase.from("quote_requests").select("*").order("created_at", { ascending: false }));
  const partners = useTable("partners", () => supabase.from("partner_applications").select("*").order("created_at", { ascending: false }));
  const contacts = useTable("contacts", () => supabase.from("contact_messages").select("*").order("created_at", { ascending: false }));
  const products = useTable("products", () => supabase.from("products").select("*, categories(nome)").order("created_at", { ascending: false }));
  const qc = useQueryClient();
  const update = useMutation({
    mutationFn: async ({ table, id, values }: { table: "quote_requests" | "partner_applications" | "contact_messages" | "products"; id: string; values: Record<string, unknown> }) => {
      const { error } = await supabase.from(table).update(values as never).eq("id", id); if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin"] }); toast.success("Atualizado"); },
    onError: () => toast.error("Falha ao atualizar"),
  });
  const novos = (quotes.data ?? []).filter((q) => q.status === "novo").length;
  const stats = [["Orçamentos novos", novos], ["Total de orçamentos", quotes.data?.length ?? 0], ["Parceiros em análise", (partners.data ?? []).filter((p) => p.status === "em_analise").length], ["Produtos publicados", (products.data ?? []).filter((p) => p.publicado).length]] as const;

  return (
    <>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([t, v]) => <div key={t} className="rounded-lg border bg-card p-5 shadow-card"><p className="text-sm text-muted-foreground">{t}</p><p className="font-display text-4xl font-bold text-primary">{v}</p></div>)}
      </div>
      <Tabs defaultValue="quotes">
        <TabsList className="flex-wrap"><TabsTrigger value="quotes">Orçamentos</TabsTrigger><TabsTrigger value="products">Produtos</TabsTrigger><TabsTrigger value="partners">Parceiros</TabsTrigger><TabsTrigger value="contacts">Mensagens</TabsTrigger></TabsList>

        <TabsContent value="quotes" className="mt-4 space-y-3">
          {(quotes.data ?? []).length === 0 && <Empty text="Nenhuma solicitação de orçamento ainda." />}
          {(quotes.data ?? []).map((q) => (
            <div key={q.id} className="rounded-lg border bg-card p-4 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-primary">{q.nome}{q.empresa ? ` · ${q.empresa}` : ""}</p>
                  <p className="text-sm text-muted-foreground">{q.email} · {q.telefone}</p>
                  <p className="mt-1 text-sm">{MODALIDADE_LABEL[q.modalidade]} · {q.tipo_container ?? "Tipo não definido"} · {q.quantidade} un.{q.periodo ? ` · ${q.periodo}` : ""}</p>
                  <p className="text-sm text-muted-foreground">{[q.cidade, q.estado, q.cep].filter(Boolean).join(" · ")} · {date(q.created_at)}</p>
                  {q.mensagem && <p className="mt-2 max-w-2xl whitespace-pre-line text-sm">{q.mensagem}</p>}
                </div>
                <select className={`${selectCls} w-48 capitalize`} value={q.status} onChange={(e) => update.mutate({ table: "quote_requests", id: q.id, values: { status: e.target.value } })}>
                  {QUOTE_STATUS.map((s) => <option key={s} value={s}>{label(s)}</option>)}
                </select>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="products" className="mt-4 space-y-4">
          <ProductForm />
          {(products.data ?? []).length === 0 && <Empty text="Nenhum produto cadastrado." />}
          {(products.data ?? []).map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4 shadow-card">
              <div>
                <p className="font-semibold text-primary">{p.titulo}</p>
                <p className="text-sm text-muted-foreground">{(p.categories as { nome: string } | null)?.nome ?? "Sem categoria"} · {MODALIDADE_LABEL[p.modalidade]} · {[brl(p.preco_locacao_mensal) && `${brl(p.preco_locacao_mensal)}/mês`, brl(p.preco_venda)].filter(Boolean).join(" · ") || "Sob consulta"}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant={p.publicado ? "secondary" : "cta"} onClick={() => update.mutate({ table: "products", id: p.id, values: { publicado: !p.publicado } })}>{p.publicado ? <><EyeOff />Despublicar</> : <><Eye />Publicar</>}</Button>
                {p.publicado && <Button asChild size="sm" variant="outline"><Link to="/produto/$slug" params={{ slug: p.slug }}>Ver</Link></Button>}
                <Button size="icon" variant="ghost" aria-label="Excluir" onClick={async () => { if (!confirm("Excluir este produto?")) return; const { error } = await supabase.from("products").delete().eq("id", p.id); if (error) toast.error("Falha ao excluir"); else qc.invalidateQueries({ queryKey: ["admin"] }); }}><Trash2 /></Button>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="partners" className="mt-4 space-y-3">
          {(partners.data ?? []).length === 0 && <Empty text="Nenhum cadastro de parceiro." />}
          {(partners.data ?? []).map((p) => (
            <div key={p.id} className="flex flex-wrap items-start justify-between gap-3 rounded-lg border bg-card p-4 shadow-card">
              <div>
                <p className="font-semibold text-primary">{p.razao_social} <span className="font-normal text-muted-foreground">· CNPJ {p.cnpj}</span></p>
                <p className="text-sm text-muted-foreground">{p.responsavel} · {p.email} · {p.telefone}</p>
                <p className="text-sm">{p.cidade} – {p.estado}{p.qtd_containers != null ? ` · ${p.qtd_containers} containers` : ""}{p.tipos ? ` · ${p.tipos}` : ""}</p>
                {p.mensagem && <p className="mt-1 text-sm">{p.mensagem}</p>}
              </div>
              <select className={`${selectCls} w-40 capitalize`} value={p.status} onChange={(e) => update.mutate({ table: "partner_applications", id: p.id, values: { status: e.target.value } })}>
                {PARTNER_STATUS.map((s) => <option key={s} value={s}>{label(s)}</option>)}
              </select>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="contacts" className="mt-4 space-y-3">
          {(contacts.data ?? []).length === 0 && <Empty text="Nenhuma mensagem recebida." />}
          {(contacts.data ?? []).map((m) => (
            <div key={m.id} className="rounded-lg border bg-card p-4 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-primary">{m.nome} <span className="font-normal text-muted-foreground">· {m.email}{m.telefone ? ` · ${m.telefone}` : ""}</span></p>
                <label className="flex items-center gap-2 text-sm">Lida <Switch checked={m.lido} onCheckedChange={(v) => update.mutate({ table: "contact_messages", id: m.id, values: { lido: v } })} /></label>
              </div>
              {m.assunto && <p className="text-sm font-medium">{m.assunto}</p>}
              <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{m.mensagem}</p>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </>
  );
}

const Empty = ({ text }: { text: string }) => <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{text}</p>;

const slugify = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function ProductForm() {
  const [open, setOpen] = useState(false);
  const { data: cats = [] } = useQuery(categoriesQuery());
  const qc = useQueryClient();
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const titulo = (f["titulo"] ?? "").trim(); if (titulo.length < 3) return void toast.error("Título muito curto");
    const num = (v?: string) => (v && v.trim() ? Number(v.replace(",", ".")) : null);
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from("products").insert({
      titulo, slug: `${slugify(titulo)}-${Math.random().toString(36).slice(2, 6)}`,
      descricao: f["descricao"] || null, category_id: f["category_id"] || null, modalidade: f["modalidade"] ?? "locacao",
      tamanho: f["tamanho"] || null, condicao: f["condicao"] || null, cidade: f["cidade"] || null, estado: f["estado"] || null,
      preco_locacao_mensal: num(f["preco_locacao_mensal"]), preco_venda: num(f["preco_venda"]),
      imagem_url: f["imagem_url"]?.startsWith("https://") ? f["imagem_url"] : null,
      contratacao_direta: f["contratacao_direta"] === "on", publicado: false, created_by: u.user?.id ?? null,
    });
    if (error) return void toast.error("Falha ao salvar produto");
    toast.success("Produto salvo como rascunho"); form.reset(); setOpen(false); qc.invalidateQueries({ queryKey: ["admin"] });
  };
  if (!open) return <Button variant="cta" onClick={() => setOpen(true)}><Plus />Novo produto</Button>;
  return (
    <form onSubmit={submit} className="grid gap-4 rounded-lg border bg-card p-5 shadow-card sm:grid-cols-2 lg:grid-cols-3">
      <div className="space-y-1.5 sm:col-span-2"><Label>Título *</Label><Input name="titulo" required maxLength={140} /></div>
      <div className="space-y-1.5"><Label>Categoria</Label><select name="category_id" className={selectCls}><option value="">—</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></div>
      <div className="space-y-1.5"><Label>Modalidade</Label><select name="modalidade" className={selectCls}><option value="locacao">Locação</option><option value="venda">Venda</option><option value="ambos">Ambos</option></select></div>
      <div className="space-y-1.5"><Label>Tamanho</Label><Input name="tamanho" placeholder="Ex.: 20 pés" /></div>
      <div className="space-y-1.5"><Label>Condição</Label><Input name="condicao" placeholder="Novo, seminovo…" /></div>
      <div className="space-y-1.5"><Label>Preço locação/mês (R$)</Label><Input name="preco_locacao_mensal" inputMode="decimal" /></div>
      <div className="space-y-1.5"><Label>Preço venda (R$)</Label><Input name="preco_venda" inputMode="decimal" /></div>
      <div className="grid grid-cols-[1fr_90px] gap-3"><div className="space-y-1.5"><Label>Cidade</Label><Input name="cidade" /></div><div className="space-y-1.5"><Label>UF</Label><select name="estado" className={selectCls}><option value="">—</option>{UFS.map((u) => <option key={u}>{u}</option>)}</select></div></div>
      <div className="space-y-1.5 sm:col-span-2"><Label>URL da imagem (https)</Label><Input name="imagem_url" type="url" /></div>
      <label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" name="contratacao_direta" /> Permite contratação direta</label>
      <div className="space-y-1.5 sm:col-span-2 lg:col-span-3"><Label>Descrição</Label><Textarea name="descricao" rows={3} /></div>
      <div className="flex gap-2 sm:col-span-2 lg:col-span-3"><Button type="submit" variant="cta">Salvar rascunho</Button><Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button></div>
    </form>
  );
}

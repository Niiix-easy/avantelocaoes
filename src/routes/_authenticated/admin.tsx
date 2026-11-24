import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BarChart3, Check, Settings } from "lucide-react";
import { type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { db, ResourceManager } from "@/components/admin/ResourceManager";
import { MODULES, UNIT_STATUS } from "@/components/admin/modules";
import { SOCIALS } from "@/components/site/Social";
import { useAuth } from "@/hooks/use-auth";
import { UFS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { PartnerAI } from "@/components/admin/PartnerAI";
import { SecurityCheck } from "@/components/admin/SecurityCheck";
import { FinanceOverview } from "@/components/admin/FinanceOverview";
import { ClientsManager } from "@/components/admin/ClientsManager";
import { OpenOrders } from "@/components/admin/OpenOrders";
import { ClientTracking } from "@/components/admin/ClientTracking";

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: z.object({ m: z.string().max(40).optional().catch(undefined) }),
  head: () => ({ meta: [{ title: "Sistema de gestão | Avante Locações" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

const EXTRA = [
  { id: "relatorios", group: "Visão geral", title: "Relatórios" },
  { id: "em-aberto", group: "Visão geral", title: "Pedidos em aberto" },
  { id: "clientes", group: "Visão geral", title: "Clientes" },
  { id: "acompanhamento", group: "Visão geral", title: "Pedidos e contratos" },
  { id: "financeiro", group: "Financeiro", title: "Visão financeira" },
  { id: "candidaturas", group: "Parceiros", title: "Candidaturas" },
  { id: "analise-ia", group: "Parceiros", title: "Análise com IA" },
  { id: "configuracoes", group: "Sistema", title: "Configurações" },
  { id: "seguranca", group: "Sistema", title: "Segurança" },
];

function AdminPage() {
  const { isAdmin, loading } = useAuth();
  const { m = "relatorios" } = Route.useSearch();
  if (loading) return <div className="container-page py-20 text-muted-foreground">Carregando…</div>;
  if (!isAdmin) return <div className="container-page py-20"><h1 className="text-3xl font-bold text-primary">Acesso restrito</h1><p className="text-muted-foreground">Esta área é exclusiva da administração.</p></div>;
  const all = [...EXTRA, ...MODULES];
  const groups = [...new Set(all.map((x) => x.group))];
  const mod = MODULES.find((x) => x.id === m);
  return (
    <div className="container-page grid gap-8 py-8 lg:grid-cols-[220px_1fr]">
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <div><p className="eyebrow">Avante</p><h1 className="text-2xl font-bold uppercase text-primary">Gestão</h1></div>
        <nav className="flex gap-4 overflow-x-auto lg:flex-col lg:gap-5">
          {groups.map((g) => (
            <div key={g} className="min-w-max">
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{g}</p>
              <ul className="flex gap-1 lg:flex-col">
                {all.filter((x) => x.group === g).map((x) => (
                  <li key={x.id}><Link to="/admin" search={{ m: x.id }} className={cn("block whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm", m === x.id ? "bg-accent text-accent-foreground" : "hover:bg-secondary")}>{x.title}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
      <section className="min-w-0">
        {m === "relatorios" && <Reports />}
        {m === "candidaturas" && <Applications />}
        {m === "configuracoes" && <SettingsForm />}
        {m === "analise-ia" && <PartnerAI />}
        {m === "seguranca" && <SecurityCheck />}
        {m === "financeiro" && <FinanceOverview />}
        {m === "acompanhamento" && <ClientTracking />}
        {m === "clientes" && <ClientsManager />}
        {m === "em-aberto" && <OpenOrders />}
        {mod && <ResourceManager key={mod.id} table={mod.table} title={mod.title} fields={mod.fields} defaults={mod.defaults} canDelete={mod.canDelete ?? true} />}
      </section>
    </div>
  );
}

const sum = (rows: Record<string, unknown>[], k: string) => rows.reduce((a, r) => a + Number(r[k] ?? 0), 0);
const money = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function Reports() {
  const { data } = useQuery({ queryKey: ["admin", "reports"], queryFn: async () => {
    const t = ["quote_requests", "proposals", "orders", "container_units", "payments", "commissions", "deliveries", "maintenances"] as const;
    const res = await Promise.all(t.map((x) => db.from(x).select("*").limit(5000)));
    return Object.fromEntries(t.map((x, i) => [x, (res[i].data ?? []) as Record<string, unknown>[]]));
  } });
  if (!data) return <p className="text-muted-foreground">Carregando…</p>;
  const units = data["container_units"]!, pays = data["payments"]!, props = data["proposals"]!;
  const by = (rows: Record<string, unknown>[], s: string) => rows.filter((r) => r["status"] === s);
  const ocupadas = units.filter((u) => ["locado", "reservado"].includes(String(u["status"]))).length;
  const enviadas = props.filter((p) => p["status"] !== "rascunho").length;
  const cards: [string, string | number][] = [
    ["Leads novos", by(data["quote_requests"]!, "novo").length],
    ["Propostas abertas", props.filter((p) => ["enviada", "negociacao"].includes(String(p["status"]))).length],
    ["Conversão de propostas", enviadas ? `${Math.round((by(props, "aceita").length / enviadas) * 100)}%` : "—"],
    ["Pedidos em andamento", data["orders"]!.filter((o) => ["pendente", "confirmado", "em_execucao"].includes(String(o["status"]))).length],
    ["Receita recebida", money(sum(by(pays, "pago"), "valor"))],
    ["A receber", money(sum(by(pays, "pendente"), "valor"))],
    ["Em atraso", money(sum(by(pays, "atrasado"), "valor"))],
    ["Repasses pendentes", money(sum(data["commissions"]!.filter((c) => c["status"] !== "repassado" && c["status"] !== "cancelado"), "valor_repasse"))],
    ["Unidades cadastradas", units.length],
    ["Taxa de ocupação", units.length ? `${Math.round((ocupadas / units.length) * 100)}%` : "—"],
    ["Entregas/retiradas pendentes", data["deliveries"]!.filter((d) => ["a_agendar", "agendada", "em_rota"].includes(String(d["status"]))).length],
    ["Manutenções abertas", data["maintenances"]!.filter((d) => d["status"] !== "concluida" && d["status"] !== "cancelada").length],
  ];
  return (
    <div className="space-y-8">
      <h2 className="flex items-center gap-2 text-2xl font-semibold text-primary"><BarChart3 className="text-accent" />Relatórios</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([t, v]) => <div key={t} className="rounded-lg border bg-card p-5 shadow-card"><p className="text-sm text-muted-foreground">{t}</p><p className="font-display text-3xl font-bold text-primary">{v}</p></div>)}
      </div>
      <div>
        <h3 className="mb-3 text-lg font-semibold text-primary">Estoque por situação</h3>
        <div className="space-y-2">
          {UNIT_STATUS.map((s) => { const n = units.filter((u) => u["status"] === s).length; const pct = units.length ? (n / units.length) * 100 : 0; return (
            <div key={s} className="flex items-center gap-3 text-sm"><span className="w-28 capitalize">{s.replace(/_/g, " ")}</span><div className="h-3 flex-1 overflow-hidden rounded bg-secondary"><div className="h-full bg-accent" style={{ width: `${pct}%` }} /></div><span className="w-8 text-right">{n}</span></div>
          ); })}
        </div>
      </div>
    </div>
  );
}

function Applications() {
  const qc = useQueryClient();
  const approve = async (id: string) => {
    const { data, error } = await db.rpc("approve_partner", { _application_id: id });
    if (error) { toast.error(error.message); return; }
    toast.success(data === "vinculado" ? "Aprovado e portal do fornecedor liberado" : "Aprovado. O portal será liberado quando o fornecedor criar a conta com o mesmo e-mail e você aprovar novamente.");
    qc.invalidateQueries({ queryKey: ["admin"] });
  };
  return <ResourceManager table="partner_applications" title="Candidaturas de parceiros" canDelete={false}
    fields={[
      { name: "razao_social", label: "Razão social", required: true }, { name: "cnpj", label: "CNPJ", required: true }, { name: "responsavel", label: "Responsável", required: true },
      { name: "cidade", label: "Cidade", required: true }, { name: "estado", label: "UF", type: "select", options: UFS, required: true },
      { name: "status", label: "Status", type: "select", options: ["em_analise", "aprovado", "reprovado"], required: true },
      { name: "email", label: "E-mail", required: true, hideInList: true }, { name: "telefone", label: "Telefone", required: true, hideInList: true },
      { name: "qtd_containers", label: "Qtd. containers", type: "number", hideInList: true }, { name: "tipos", label: "Tipos", hideInList: true },
      { name: "mensagem", label: "Mensagem", type: "textarea", hideInList: true },
    ]}
    rowActions={(r) => <Button size="sm" variant="cta" className="mr-1" onClick={() => approve(r.id)}><Check />Aprovar</Button>} />;
}

function SettingsForm() {
  const qc = useQueryClient();
  const { data: s } = useQuery({ queryKey: ["admin", "settings"], queryFn: async () => (await db.from("site_settings").select("*").eq("id", 1).maybeSingle()).data as Record<string, string | null> | null });
  const fields = [...SOCIALS.map((x) => ({ k: x.key, l: `${x.label} (endereço completo)`, ph: `https://${x.key}.com/…` })),
    { k: "whatsapp", l: "WhatsApp (com DDD)", ph: "(66) 9…" }, { k: "telefone", l: "Telefone", ph: "" }, { k: "email", l: "E-mail oficial", ph: "" }, { k: "ga_id", l: "Google Analytics (ID G-…)", ph: "G-XXXXXXX" }];
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = Object.fromEntries(fields.map((f) => [f.k, String(fd.get(f.k) ?? "").trim() || null]));
    for (const x of SOCIALS) if (v[x.key] && !/^https:\/\//.test(v[x.key]!)) { toast.error(`${x.label}: use um endereço começando com https://`); return; }
    const { error } = await db.from("site_settings").update({ ...v, updated_at: new Date().toISOString() }).eq("id", 1);
    if (error) { toast.error(error.message); return; }
    toast.success("Configurações salvas"); qc.invalidateQueries();
  };
  if (s === undefined) return <p className="text-muted-foreground">Carregando…</p>;
  return (
    <form onSubmit={submit} className="space-y-5">
      <h2 className="flex items-center gap-2 text-2xl font-semibold text-primary"><Settings className="text-accent" />Configurações do site</h2>
      <p className="text-sm text-muted-foreground">Os ícones de redes sociais e o botão de WhatsApp só aparecem no rodapé e no contato depois que o endereço oficial é preenchido aqui.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => <div key={f.k} className="space-y-1.5"><Label htmlFor={f.k}>{f.l}</Label><Input id={f.k} name={f.k} defaultValue={s?.[f.k] ?? ""} placeholder={f.ph} /></div>)}
      </div>
      <Button type="submit" variant="cta">Salvar configurações</Button>
    </form>
  );
}

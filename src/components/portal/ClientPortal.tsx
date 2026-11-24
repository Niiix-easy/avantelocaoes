import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, FileText, Plus } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { db, human } from "@/components/admin/ResourceManager";
import { brl, MODALIDADE_LABEL } from "@/lib/site";

type R = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const d = (s?: string | null) => (s ? new Date(`${s.slice(0, 10)}T12:00:00`).toLocaleDateString("pt-BR") : "—");

function useMine(table: string, userId: string, col = "cliente_id") {
  return useQuery({ queryKey: ["mine", table, userId], queryFn: async () => {
    const { data, error } = await db.from(table).select("*").eq(col, userId).order("created_at", { ascending: false });
    if (error) throw error; return (data ?? []) as R[];
  } });
}

function useLinked(userId: string) {
  return useQuery({ queryKey: ["mine", "linked", userId], queryFn: async () => {
    const ids = (((await db.from("clients").select("id").eq("user_id", userId)).data ?? []) as R[]).map((c) => c["id"] as string);
    const inList = (col: string, v: string[]) => (v.length ? `,${col}.in.(${v.join(",")})` : "");
    const sort = (rows: R[] | null) => (rows ?? []).sort((a, b) => String(b["created_at"]).localeCompare(String(a["created_at"])));
    const orders = sort(((await db.from("orders").select("*").or(`cliente_id.eq.${userId}${inList("client_id", ids)}`)).data ?? []) as R[]);
    const oids = orders.map((o) => o["id"] as string);
    const [c, p, dl] = await Promise.all([
      db.from("contracts").select("*").or(`cliente_id.eq.${userId}${inList("client_id", ids)}${inList("order_id", oids)}`),
      db.from("payments").select("*").or(`cliente_id.eq.${userId}${inList("order_id", oids)}`),
      db.from("deliveries").select("*").or(`cliente_id.eq.${userId}${inList("order_id", oids)}`),
    ]);
    const contracts = sort((c.data ?? []) as R[]);
    const cids = contracts.map((x) => x["id"] as string);
    const ev = cids.length ? (((await db.from("contract_events").select("*").in("contract_id", cids).order("created_at", { ascending: false })).data ?? []) as R[]) : [];
    return { orders, contracts, payments: sort((p.data ?? []) as R[]), deliveries: sort((dl.data ?? []) as R[]), events: ev };
  } });
}

const Card = ({ title, sub, status, children }: { title: string; sub?: string | undefined; status?: string | undefined; children?: React.ReactNode }) => (
  <div className="rounded-lg border bg-card p-4 shadow-card">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div><p className="font-semibold text-primary">{title}</p>{sub && <p className="text-sm text-muted-foreground">{sub}</p>}</div>
      {status && <Badge variant="secondary" className="capitalize">{human(status)}</Badge>}
    </div>
    {children}
  </div>
);
const List = ({ rows, empty, render }: { rows: R[] | undefined; empty: string; render: (r: R) => React.ReactNode }) =>
  !rows ? <p className="text-muted-foreground">Carregando…</p> : rows.length === 0 ? <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{empty}</p> : <div className="grid gap-3">{rows.map(render)}</div>;

export function ClientPortal({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const quotes = useMine("quote_requests", userId, "user_id");
  const proposals = useMine("proposals", userId);
  const linked = useLinked(userId).data;
  const orders = { data: linked?.orders }, contracts = { data: linked?.contracts }, payments = { data: linked?.payments }, deliveries = { data: linked?.deliveries };
  const notes = useMine("notifications", userId, "user_id");
  const unread = (notes.data ?? []).filter((n) => !n["lido"]).length;
  const open = (proposals.data ?? []).filter((p) => ["enviada", "negociacao"].includes(p["status"])).length;

  const respond = async (id: string, acao: "aceitar" | "recusar" | "negociar") => {
    const msg = acao === "negociar" ? prompt("O que você gostaria de ajustar na proposta?") : acao === "recusar" ? prompt("Motivo (opcional)") ?? "" : "";
    if (acao === "negociar" && !msg) return;
    const { error } = await db.rpc("respond_proposal", { _id: id, _acao: acao, _mensagem: msg });
    if (error) { toast.error(error.message); return; }
    toast.success(acao === "aceitar" ? "Proposta aceita! Seu pedido foi criado." : "Resposta enviada");
    qc.invalidateQueries({ queryKey: ["mine"] });
  };
  const markRead = async () => { await db.from("notifications").update({ lido: true }).eq("user_id", userId).eq("lido", false); qc.invalidateQueries({ queryKey: ["mine"] }); };

  return (
    <Tabs defaultValue={open ? "propostas" : "solicitacoes"}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <TabsList className="flex-wrap">
          <TabsTrigger value="solicitacoes">Solicitações</TabsTrigger>
          <TabsTrigger value="propostas">Propostas{open ? ` (${open})` : ""}</TabsTrigger>
          <TabsTrigger value="pedidos">Pedidos</TabsTrigger>
          <TabsTrigger value="contratos">Contratos</TabsTrigger>
          <TabsTrigger value="financeiro">Financeiro</TabsTrigger>
          <TabsTrigger value="logistica">Entregas</TabsTrigger>
          <TabsTrigger value="avisos"><Bell className="mr-1 h-3.5 w-3.5" />Avisos{unread ? ` (${unread})` : ""}</TabsTrigger>
        </TabsList>
        <Button asChild variant="cta"><Link to="/orcamento"><Plus />Novo orçamento</Link></Button>
      </div>

      <TabsContent value="solicitacoes"><List rows={quotes.data} empty="Você ainda não enviou solicitações estando conectado." render={(q) => (
        <Card key={q["id"]} title={`${q["tipo_container"] ?? "Container"} · ${MODALIDADE_LABEL[q["modalidade"]] ?? ""} · ${q["quantidade"]} un.`} sub={`${[q["cidade"], q["estado"]].filter(Boolean).join(" – ")} · ${d(q["created_at"])}`} status={q["status"]} />
      )} /></TabsContent>

      <TabsContent value="propostas"><List rows={proposals.data} empty="Nenhuma proposta recebida ainda. Assim que a equipe analisar sua solicitação, ela aparece aqui." render={(p) => (
        <Card key={p["id"]} title={p["titulo"]} sub={`Validade: ${d(p["validade"])}`} status={p["status"]}>
          <div className="mt-3 grid gap-1 text-sm sm:grid-cols-4">
            {p["valor_mensal"] && <span>Mensal: <b>{brl(p["valor_mensal"])}</b></span>}
            {p["valor_total"] && <span>Total: <b>{brl(p["valor_total"])}</b></span>}
            {p["frete"] && <span>Frete: <b>{brl(p["frete"])}</b></span>}
            {p["prazo_meses"] && <span>Prazo: <b>{p["prazo_meses"]} meses</b></span>}
          </div>
          {p["condicoes"] && <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{p["condicoes"]}</p>}
          {p["resposta_cliente"] && <p className="mt-2 text-sm"><b>Sua resposta:</b> {p["resposta_cliente"]}</p>}
          {["enviada", "negociacao"].includes(p["status"]) && (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="cta" onClick={() => respond(p["id"], "aceitar")}>Aceitar proposta</Button>
              <Button size="sm" variant="secondary" onClick={() => respond(p["id"], "negociar")}>Negociar</Button>
              <Button size="sm" variant="ghost" onClick={() => respond(p["id"], "recusar")}>Recusar</Button>
            </div>
          )}
        </Card>
      )} /></TabsContent>

      <TabsContent value="pedidos"><List rows={orders.data} empty="Nenhum pedido ainda." render={(o) => (
        <Card key={o["id"]} title={`Pedido #${String(o["id"]).slice(0, 8).toUpperCase()} · ${MODALIDADE_LABEL[o["modalidade"]] ?? ""}`} sub={`${o["origem"] === "direta" ? "Contratação direta" : "Via proposta"} · ${d(o["created_at"])}${o["valor_total"] ? ` · ${brl(o["valor_total"])}` : ""}`} status={o["status"]} />
      )} /></TabsContent>

      <TabsContent value="contratos"><List rows={contracts.data} empty="Nenhum contrato ainda." render={(c) => (
        <Card key={c["id"]} title={`Contrato ${c["numero"]}`} sub={`${d(c["inicio"])} a ${d(c["fim"])}${c["valor_mensal"] ? ` · ${brl(c["valor_mensal"])}/mês` : ""}`} status={c["status"]}>
          {(() => { const ev = (linked?.events ?? []).filter((e) => e["contract_id"] === c["id"]); return ev.length ? (
            <details className="mt-3 text-sm"><summary className="cursor-pointer font-medium text-primary">Histórico do contrato ({ev.length})</summary>
              <ol className="mt-2 space-y-1.5 border-l-2 border-accent pl-3">{ev.map((e) => <li key={e["id"]}><span className="text-muted-foreground">{new Date(e["created_at"]).toLocaleString("pt-BR")}</span> — {e["descricao"]}</li>)}</ol></details>) : null; })()}
          {c["documento_url"] && <Button asChild size="sm" variant="outline" className="mt-3"><a href={c["documento_url"]} target="_blank" rel="noopener noreferrer"><FileText />Ver documento</a></Button>}
        </Card>
      )} /></TabsContent>

      <TabsContent value="financeiro"><List rows={payments.data} empty="Nenhuma cobrança ainda." render={(p) => (
        <Card key={p["id"]} title={`${p["descricao"]} · ${brl(p["valor"])}`} sub={`Vencimento ${d(p["vencimento"])}${p["pago_em"] ? ` · pago em ${d(p["pago_em"])}` : ""}`} status={p["status"]} />
      )} /></TabsContent>

      <TabsContent value="logistica"><List rows={deliveries.data} empty="Nenhuma entrega ou retirada agendada." render={(x) => (
        <Card key={x["id"]} title={`${human(x["tipo"])} · ${[x["cidade"], x["estado"]].filter(Boolean).join(" – ") || "Local a confirmar"}`} sub={`Data: ${d(x["agendado_para"])}`} status={x["status"]} />
      )} /></TabsContent>

      <TabsContent value="avisos">
        {unread > 0 && <Button size="sm" variant="outline" className="mb-3" onClick={markRead}>Marcar todos como lidos</Button>}
        <List rows={notes.data} empty="Sem avisos." render={(n) => (
          <Card key={n["id"]} title={n["titulo"]} sub={`${n["mensagem"] ?? ""} · ${d(n["created_at"])}`} status={n["lido"] ? undefined : "novo"} />
        )} />
      </TabsContent>
    </Tabs>
  );
}

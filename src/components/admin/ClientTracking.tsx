import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardList, History } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db, human } from "./ResourceManager";

type R = Record<string, unknown> & { id: string };
const money = (v: unknown) => (v == null ? "—" : Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));
const date = (v: unknown) => (v ? new Date(String(v).length === 10 ? `${String(v)}T12:00:00` : String(v)).toLocaleDateString("pt-BR") : "—");

export function ClientTracking() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const { data } = useQuery({ queryKey: ["admin", "tracking"], queryFn: async () => {
    const [o, c, e, p, pr] = await Promise.all([
      db.from("orders").select("*").order("created_at", { ascending: false }).limit(1000),
      db.from("contracts").select("*").order("created_at", { ascending: false }).limit(1000),
      db.from("contract_events").select("*").order("created_at", { ascending: false }).limit(5000),
      db.from("profiles").select("id, nome, empresa"),
      db.from("products").select("id, titulo"),
    ]);
    const name = Object.fromEntries(((p.data ?? []) as R[]).map((x) => [x.id, String(x["empresa"] || x["nome"] || "Cliente")]));
    return { orders: (o.data ?? []) as R[], contracts: (c.data ?? []) as R[], events: (e.data ?? []) as R[], name, prod: Object.fromEntries(((pr.data ?? []) as R[]).map((x) => [x.id, String(x["titulo"])])) };
  } });
  if (!data) return <p className="text-muted-foreground">Carregando…</p>;
  const cli = (id: unknown) => (id ? data.name[String(id)] ?? "Cliente" : "—");
  const match = (r: R) => !q || `${cli(r["cliente_id"])} ${r["numero"] ?? ""} ${r.id}`.toLowerCase().includes(q.toLowerCase());
  const addNote = async (id: string) => {
    if (!note.trim()) return;
    const { error } = await db.from("contract_events").insert({ contract_id: id, tipo: "nota", descricao: note.trim().slice(0, 2000) });
    if (error) { toast.error(error.message); return; }
    setNote(""); toast.success("Anotação registrada"); qc.invalidateQueries({ queryKey: ["admin", "tracking"] });
  };
  return (
    <div className="space-y-8">
      <h2 className="flex items-center gap-2 text-2xl font-semibold text-primary"><ClipboardList className="text-accent" />Pedidos e contratos dos clientes</h2>
      <Input placeholder="Buscar por cliente, número do contrato ou pedido…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-md" />
      <div>
        <h3 className="mb-3 text-lg font-semibold text-primary">Pedidos</h3>
        {!data.orders.filter(match).length ? <p className="text-sm text-muted-foreground">Nenhum pedido encontrado.</p> : (
          <div className="overflow-x-auto rounded-lg border"><table className="w-full text-sm">
            <thead className="bg-secondary text-left"><tr><th className="p-2">Pedido</th><th className="p-2">Cliente</th><th className="p-2">Produto</th><th className="p-2">Modalidade</th><th className="p-2">Período</th><th className="p-2">Total</th><th className="p-2">Status</th></tr></thead>
            <tbody>{data.orders.filter(match).map((o) => (
              <tr key={o.id} className="border-t"><td className="p-2 font-mono">{o.id.slice(0, 8)}</td><td className="p-2">{cli(o["cliente_id"])}</td><td className="p-2">{data.prod[String(o["product_id"])] ?? "—"}</td><td className="p-2 capitalize">{human(o["modalidade"])}</td><td className="p-2">{date(o["inicio"])} a {date(o["fim"])}</td><td className="p-2">{money(o["valor_total"])}</td><td className="p-2 capitalize">{human(o["status"])}</td></tr>))}</tbody>
          </table></div>)}
      </div>
      <div>
        <h3 className="mb-3 text-lg font-semibold text-primary">Contratos</h3>
        {!data.contracts.filter(match).length ? <p className="text-sm text-muted-foreground">Nenhum contrato encontrado.</p> : (
          <div className="space-y-3">{data.contracts.filter(match).map((c) => { const ev = data.events.filter((e) => e["contract_id"] === c.id); return (
            <div key={c.id} className="rounded-lg border bg-card p-4 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><p className="font-semibold text-primary">Contrato {String(c["numero"])} · <span className="capitalize">{human(c["status"])}</span></p>
                  <p className="text-sm text-muted-foreground">{cli(c["cliente_id"])} · {human(c["tipo"])} · {money(c["valor_mensal"])}/mês · {date(c["inicio"])} a {date(c["fim"])}{c["order_id"] ? ` · pedido ${String(c["order_id"]).slice(0, 8)}` : ""}</p></div>
                <Button size="sm" variant="outline" onClick={() => setOpen(open === c.id ? null : c.id)}><History />Histórico ({ev.length})</Button>
              </div>
              {open === c.id && (
                <div className="mt-4 space-y-3 border-t pt-4">
                  {!ev.length ? <p className="text-sm text-muted-foreground">Sem registros.</p> : (
                    <ol className="space-y-2 border-l-2 border-accent pl-4">{ev.map((e) => (
                      <li key={e.id} className="text-sm"><span className="text-muted-foreground">{new Date(String(e["created_at"])).toLocaleString("pt-BR")} · {human(e["tipo"])}</span><br />{String(e["descricao"])}</li>))}</ol>)}
                  <div className="flex gap-2"><Input placeholder="Adicionar anotação ao histórico…" value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} /><Button variant="cta" onClick={() => addNote(c.id)}>Registrar</Button></div>
                </div>)}
            </div>); })}</div>)}
      </div>
    </div>
  );
}

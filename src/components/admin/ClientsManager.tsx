import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Users } from "lucide-react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UFS } from "@/lib/site";
import { db, human } from "./ResourceManager";

type R = Record<string, unknown> & { id: string };
const money = (v: unknown) => (v == null ? "—" : Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));
const date = (v: unknown) => (v ? new Date(String(v).length === 10 ? `${String(v)}T12:00:00` : String(v)).toLocaleDateString("pt-BR") : "—");
const FIELDS = [["nome", "Nome / razão social *"], ["documento", "CPF / CNPJ"], ["email", "E-mail"], ["telefone", "Telefone"], ["empresa", "Empresa"], ["endereco", "Endereço"], ["cidade", "Cidade"], ["cep", "CEP"]] as const;

export function ClientsManager() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [editing, setEditing] = useState<R | "new" | null>(null);
  const { data } = useQuery({ queryKey: ["admin", "clients"], queryFn: async () => {
    const [c, o, k, pr] = await Promise.all([
      db.from("clients").select("*").order("nome"),
      db.from("orders").select("*").order("created_at", { ascending: false }).limit(2000),
      db.from("contracts").select("*").order("created_at", { ascending: false }).limit(2000),
      db.from("products").select("id, titulo"),
    ]);
    return { clients: (c.data ?? []) as R[], orders: (o.data ?? []) as R[], contracts: (k.data ?? []) as R[], prod: Object.fromEntries(((pr.data ?? []) as R[]).map((x) => [x.id, String(x["titulo"])])) };
  } });
  if (!data) return <p className="text-muted-foreground">Carregando…</p>;
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });
  const belongs = (c: R) => (r: R) => r["client_id"] === c.id || (!!c["user_id"] && r["cliente_id"] === c["user_id"]);

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v: Record<string, string | null> = {};
    for (const k of [...FIELDS.map((f) => f[0]), "estado", "status", "observacoes"]) v[k] = String(fd.get(k) ?? "").trim().slice(0, 2000) || null;
    if (!v["nome"]) { toast.error("Informe o nome do cliente"); return; }
    if (v["email"] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v["email"])) { toast.error("E-mail inválido"); return; }
    const payload = { ...v, nome: v["nome"], status: v["status"] ?? "ativo" };
    const res = editing === "new" ? await db.from("clients").insert(payload) : await db.from("clients").update(payload).eq("id", (editing as R).id);
    if (res.error) { toast.error(res.error.message); return; }
    toast.success("Cliente salvo"); setEditing(null); refresh();
  };
  const link = async (table: "orders" | "contracts", id: string, clientId: string) => {
    const { error } = await db.from(table).update({ client_id: clientId }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Vinculado ao cliente"); refresh();
  };

  const list = data.clients.filter((c) => !q || `${c["nome"]} ${c["documento"] ?? ""} ${c["email"] ?? ""} ${c["cidade"] ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  const cur = data.clients.find((c) => c.id === sel);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-2xl font-semibold text-primary"><Users className="text-accent" />Clientes</h2>
        <Button variant="cta" onClick={() => setEditing("new")}><Plus />Novo cliente</Button>
      </div>
      {editing && (
        <form onSubmit={save} className="space-y-4 rounded-lg border bg-card p-5 shadow-card">
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map(([k, l]) => <div key={k} className="space-y-1.5"><Label htmlFor={`c-${k}`}>{l}</Label><Input id={`c-${k}`} name={k} maxLength={300} defaultValue={editing === "new" ? "" : String(editing[k] ?? "")} /></div>)}
            <div className="space-y-1.5"><Label htmlFor="c-estado">UF</Label><select id="c-estado" name="estado" defaultValue={editing === "new" ? "" : String(editing["estado"] ?? "")} className="h-10 w-full rounded-md border bg-background px-3 text-sm"><option value="">—</option>{UFS.map((u) => <option key={u}>{u}</option>)}</select></div>
            <div className="space-y-1.5"><Label htmlFor="c-status">Situação</Label><select id="c-status" name="status" defaultValue={editing === "new" ? "ativo" : String(editing["status"] ?? "ativo")} className="h-10 w-full rounded-md border bg-background px-3 text-sm">{["ativo", "prospecto", "inativo"].map((s) => <option key={s}>{s}</option>)}</select></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="c-obs">Observações</Label><Textarea id="c-obs" name="observacoes" maxLength={2000} defaultValue={editing === "new" ? "" : String(editing["observacoes"] ?? "")} /></div>
          <div className="flex gap-2"><Button type="submit" variant="cta">Salvar</Button><Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancelar</Button></div>
        </form>)}
      <Input placeholder="Buscar por nome, documento, e-mail ou cidade…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-md" />
      {!list.length ? <p className="text-sm text-muted-foreground">Nenhum cliente cadastrado ainda.</p> : (
        <div className="overflow-x-auto rounded-lg border"><table className="w-full text-sm">
          <thead className="bg-secondary text-left"><tr><th className="p-2">Cliente</th><th className="p-2">Documento</th><th className="p-2">Cidade/UF</th><th className="p-2">Pedidos</th><th className="p-2">Contratos</th><th className="p-2">Situação</th><th className="p-2" /></tr></thead>
          <tbody>{list.map((c) => (
            <tr key={c.id} className="border-t"><td className="p-2 font-medium">{String(c["nome"])}{c["user_id"] ? <span className="ml-1 text-xs text-accent">(conta no site)</span> : null}</td><td className="p-2">{String(c["documento"] ?? "—")}</td><td className="p-2">{[c["cidade"], c["estado"]].filter(Boolean).join("/") || "—"}</td>
              <td className="p-2">{data.orders.filter(belongs(c)).length}</td><td className="p-2">{data.contracts.filter(belongs(c)).length}</td><td className="p-2 capitalize">{String(c["status"])}</td>
              <td className="space-x-1 p-2 text-right whitespace-nowrap"><Button size="sm" variant="outline" onClick={() => setSel(sel === c.id ? null : c.id)}>Histórico</Button><Button size="sm" variant="ghost" onClick={() => setEditing(c)}>Editar</Button></td></tr>))}</tbody>
        </table></div>)}
      {cur && (() => { const os = data.orders.filter(belongs(cur)), ks = data.contracts.filter(belongs(cur)); const free = (rows: R[]) => rows.filter((r) => !r["client_id"]); return (
        <div className="space-y-5 rounded-lg border bg-card p-5 shadow-card">
          <div><h3 className="text-xl font-semibold text-primary">{String(cur["nome"])}</h3><p className="text-sm text-muted-foreground">{[cur["email"], cur["telefone"], cur["endereco"]].filter(Boolean).join(" · ") || "Sem contato cadastrado"}</p>{cur["observacoes"] ? <p className="mt-1 text-sm">{String(cur["observacoes"])}</p> : null}</div>
          <p className="text-sm">Total em pedidos: <strong>{money(os.reduce((a, o) => a + Number(o["valor_total"] ?? 0), 0))}</strong></p>
          <div><h4 className="mb-2 font-semibold text-primary">Pedidos</h4>{!os.length ? <p className="text-sm text-muted-foreground">Nenhum pedido.</p> : <ul className="space-y-1 text-sm">{os.map((o) => <li key={o.id}>{date(o["created_at"])} · <span className="font-mono">{o.id.slice(0, 8)}</span> · {data.prod[String(o["product_id"])] ?? "—"} · {money(o["valor_total"])} · <span className="capitalize">{human(o["status"])}</span></li>)}</ul>}
            {!!free(data.orders).length && <select className="mt-2 h-9 rounded-md border bg-background px-2 text-sm" value="" onChange={(e) => e.target.value && link("orders", e.target.value, cur.id)}><option value="">Vincular pedido existente…</option>{free(data.orders).map((o) => <option key={o.id} value={o.id}>{o.id.slice(0, 8)} · {money(o["valor_total"])}</option>)}</select>}</div>
          <div><h4 className="mb-2 font-semibold text-primary">Contratos</h4>{!ks.length ? <p className="text-sm text-muted-foreground">Nenhum contrato.</p> : <ul className="space-y-1 text-sm">{ks.map((k) => <li key={k.id}>Contrato {String(k["numero"])} · {date(k["inicio"])} a {date(k["fim"])} · {money(k["valor_mensal"])}/mês · <span className="capitalize">{human(k["status"])}</span></li>)}</ul>}
            {!!free(data.contracts).length && <select className="mt-2 h-9 rounded-md border bg-background px-2 text-sm" value="" onChange={(e) => e.target.value && link("contracts", e.target.value, cur.id)}><option value="">Vincular contrato existente…</option>{free(data.contracts).map((k) => <option key={k.id} value={k.id}>{String(k["numero"])}</option>)}</select>}
            <p className="mt-2 text-xs text-muted-foreground">O histórico detalhado de cada contrato fica em Pedidos e contratos.</p></div>
        </div>); })()}
    </div>
  );
}

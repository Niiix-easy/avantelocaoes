import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PackageOpen, Radio } from "lucide-react";
import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { db, human } from "./ResourceManager";

type R = Record<string, unknown> & { id: string };
const OPEN = ["pendente", "confirmado", "em_execucao"];
const KEY = ["admin", "open-orders"];
const money = (v: unknown) => Number(v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const date = (v: unknown) => (v ? new Date(String(v).length === 10 ? `${String(v)}T12:00:00` : String(v)).toLocaleDateString("pt-BR") : "—");

export function OpenOrders() {
  const qc = useQueryClient();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const bump = () => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => qc.invalidateQueries({ queryKey: ["admin"] }), 400); };
    const ch = supabase.channel(`open-orders-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "payments" }, bump)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "payments" }, bump)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders" }, bump)
      .subscribe();
    return () => { if (timer.current) clearTimeout(timer.current); supabase.removeChannel(ch); };
  }, [qc]);
  const { data, dataUpdatedAt } = useQuery({ queryKey: KEY, queryFn: async () => {
    const [o, p, d, c, pr] = await Promise.all([
      db.from("orders").select("*").in("status", OPEN).order("created_at", { ascending: false }),
      db.from("payments").select("*").order("vencimento", { ascending: false }).limit(5000),
      db.from("deliveries").select("*").limit(5000),
      db.from("clients").select("id, nome"),
      db.from("products").select("id, titulo"),
    ]);
    const m = (rows: unknown, k: string) => Object.fromEntries(((rows ?? []) as R[]).map((x) => [x.id, String(x[k])]));
    return { orders: (o.data ?? []) as R[], pays: (p.data ?? []) as R[], dels: (d.data ?? []) as R[], cli: m(c.data, "nome"), prod: m(pr.data, "titulo") };
  } });
  if (!data) return <p className="text-muted-foreground">Carregando…</p>;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-2xl font-semibold text-primary"><PackageOpen className="text-accent" />Pedidos em aberto</h2>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Radio className="size-3.5 text-accent" />Atualiza sozinho · {new Date(dataUpdatedAt).toLocaleTimeString("pt-BR")}</p>
      </div>
      {!data.orders.length ? <p className="text-sm text-muted-foreground">Nenhum pedido em aberto.</p> : data.orders.map((o) => {
        const pays = data.pays.filter((p) => p["order_id"] === o.id);
        const pago = pays.filter((p) => p["status"] === "pago").reduce((a, p) => a + Number(p["valor"] ?? 0), 0);
        const ent = data.dels.filter((d) => d["order_id"] === o.id && d["tipo"] === "entrega").sort((a, b) => String(a["agendado_para"] ?? "").localeCompare(String(b["agendado_para"] ?? "")))[0];
        const prazo = ent?.["agendado_para"] ?? o["inicio"];
        const atrasada = prazo && ent?.["status"] !== "concluida" && String(prazo) < new Date().toISOString().slice(0, 10);
        return (
          <div key={o.id} className="rounded-lg border bg-card p-4 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="font-semibold text-primary">Pedido <span className="font-mono">{o.id.slice(0, 8)}</span> · <span className="capitalize">{human(o["status"])}</span></p>
                <p className="text-sm text-muted-foreground">{data.cli[String(o["client_id"])] ?? "Cliente não vinculado"} · {data.prod[String(o["product_id"])] ?? "—"} · {human(o["modalidade"])}</p></div>
              <div className="text-right text-sm"><p>Prazo de entrega: <strong className={atrasada ? "text-destructive" : ""}>{date(prazo)}</strong>{ent ? ` (${human(ent["status"])})` : ""}</p>
                <p>Pago {money(pago)} de {money(o["valor_total"])}</p></div>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded bg-secondary"><div className="h-full bg-accent transition-all" style={{ width: `${Math.min(100, Number(o["valor_total"]) ? (pago / Number(o["valor_total"])) * 100 : 0)}%` }} /></div>
            <h4 className="mt-4 mb-1 text-sm font-semibold text-primary">Histórico de pagamentos</h4>
            {!pays.length ? <p className="text-sm text-muted-foreground">Nenhuma cobrança.</p> : (
              <ul className="space-y-1 text-sm">{pays.map((p) => (
                <li key={p.id} className="flex flex-wrap justify-between gap-2 border-t pt-1"><span>{String(p["descricao"])} · vence {date(p["vencimento"])}{p["pago_em"] ? ` · pago em ${date(p["pago_em"])}` : ""}{p["metodo"] ? ` (${String(p["metodo"])})` : ""}</span>
                  <span><span className={p["status"] === "atrasado" ? "text-destructive" : p["status"] === "pago" ? "text-accent" : "text-muted-foreground"}>{human(p["status"])}</span> · {money(p["valor"])}</span></li>))}</ul>)}
          </div>);
      })}
    </div>
  );
}

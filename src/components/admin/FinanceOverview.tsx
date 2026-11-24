import { useQuery, useQueryClient } from "@tanstack/react-query";
import { HandCoins, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { db, human } from "./ResourceManager";
import { avanteBalance } from "@/lib/finance";

type R = Record<string, unknown> & { id: string };
const money = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const today = () => new Date().toISOString().slice(0, 10);

export function FinanceOverview() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin", "finance"], queryFn: async () => {
    const [o, p, c, pa] = await Promise.all([
      db.from("orders").select("*").order("created_at", { ascending: false }).limit(500),
      db.from("payments").select("*").limit(5000),
      db.from("commissions").select("*").order("created_at", { ascending: false }).limit(1000),
      db.from("partners").select("id, razao_social"),
    ]);
    return { orders: (o.data ?? []) as R[], pays: (p.data ?? []) as R[], coms: (c.data ?? []) as R[], partners: Object.fromEntries(((pa.data ?? []) as R[]).map((x) => [x.id, String(x["razao_social"])])) };
  } });
  if (!data) return <p className="text-muted-foreground">Carregando…</p>;
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });
  const paidFor = (id: string) => data.pays.filter((p) => p["order_id"] === id && p["status"] === "pago").reduce((a, p) => a + Number(p["valor"] ?? 0), 0);
  const recebido = data.pays.filter((p) => p["status"] === "pago").reduce((a, p) => a + Number(p["valor"] ?? 0), 0);
  const repPagos = data.coms.filter((c) => c["status"] === "repassado").reduce((a, c) => a + Number(c["valor_repasse"] ?? 0), 0);
  const repPend = data.coms.filter((c) => c["status"] !== "repassado" && c["status"] !== "cancelado").reduce((a, c) => a + Number(c["valor_repasse"] ?? 0), 0);
  const comissoes = data.coms.filter((c) => c["status"] !== "cancelado").reduce((a, c) => a + Number(c["valor_comissao"] ?? 0), 0);
  const { saldoCaixa, saldoLivre } = avanteBalance(recebido, repPagos, repPend);

  const receive = async (o: R) => {
    const falta = Number(o["valor_total"] ?? 0) - paidFor(o.id);
    const txt = window.prompt("Valor recebido (R$):", falta > 0 ? falta.toFixed(2) : "");
    if (!txt) return;
    const valor = Number(txt.replace(",", "."));
    if (!(valor > 0)) { toast.error("Informe um valor maior que zero"); return; }
    const metodo = window.prompt("Forma de pagamento (pix, boleto, cartao, transferencia, dinheiro):", "pix") || null;
    const { error } = await db.from("payments").insert({ order_id: o.id, cliente_id: o["cliente_id"] ?? null, descricao: `Recebimento do pedido ${o.id.slice(0, 8)}`, valor, vencimento: today(), pago_em: today(), metodo, status: "pago" });
    if (error) { toast.error(error.message); return; }
    toast.success("Recebimento lançado"); refresh();
  };
  const payCommission = async (c: R) => {
    const { error } = await db.from("commissions").update({ status: "repassado", repassado_em: today() }).eq("id", c.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Repasse marcado como pago"); refresh();
  };

  const cards: [string, number][] = [["Total recebido", recebido], ["Comissões da Avante", comissoes], ["Repasses pagos", repPagos], ["Repasses a pagar", repPend], ["Saldo em caixa", saldoCaixa], ["Saldo livre (após repasses)", saldoLivre]];
  return (
    <div className="space-y-8">
      <h2 className="flex items-center gap-2 text-2xl font-semibold text-primary"><Wallet className="text-accent" />Financeiro</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([t, v]) => <div key={t} className="rounded-lg border bg-card p-5 shadow-card"><p className="text-sm text-muted-foreground">{t}</p><p className="font-display text-3xl font-bold text-primary">{money(v)}</p></div>)}
      </div>
      <div>
        <h3 className="mb-3 text-lg font-semibold text-primary">Recebimentos por pedido</h3>
        {!data.orders.length ? <p className="text-sm text-muted-foreground">Nenhum pedido ainda.</p> : (
          <div className="overflow-x-auto rounded-lg border"><table className="w-full text-sm">
            <thead className="bg-secondary text-left"><tr><th className="p-2">Pedido</th><th className="p-2">Status</th><th className="p-2">Total</th><th className="p-2">Recebido</th><th className="p-2">Falta</th><th className="p-2" /></tr></thead>
            <tbody>{data.orders.map((o) => { const tot = Number(o["valor_total"] ?? 0), pg = paidFor(o.id); return (
              <tr key={o.id} className="border-t"><td className="p-2 font-mono">{o.id.slice(0, 8)}</td><td className="p-2 capitalize">{human(o["status"])}</td><td className="p-2">{money(tot)}</td><td className="p-2">{money(pg)}</td><td className="p-2">{money(Math.max(tot - pg, 0))}</td>
                <td className="p-2 text-right"><Button size="sm" variant="cta" onClick={() => receive(o)}><HandCoins />Lançar recebimento</Button></td></tr>); })}</tbody>
          </table></div>)}
      </div>
      <div>
        <h3 className="mb-3 text-lg font-semibold text-primary">Repasses aos fornecedores</h3>
        {!data.coms.length ? <p className="text-sm text-muted-foreground">Nenhuma comissão ainda.</p> : (
          <div className="overflow-x-auto rounded-lg border"><table className="w-full text-sm">
            <thead className="bg-secondary text-left"><tr><th className="p-2">Fornecedor</th><th className="p-2">Base</th><th className="p-2">Comissão</th><th className="p-2">Repasse</th><th className="p-2">Status</th><th className="p-2" /></tr></thead>
            <tbody>{data.coms.map((c) => (
              <tr key={c.id} className="border-t"><td className="p-2">{data.partners[String(c["partner_id"])] ?? "—"}</td><td className="p-2">{money(Number(c["base"]))}</td><td className="p-2">{money(Number(c["valor_comissao"]))}</td><td className="p-2">{money(Number(c["valor_repasse"]))}</td><td className="p-2 capitalize">{human(c["status"])}{c["repassado_em"] ? ` em ${new Date(`${String(c["repassado_em"])}T12:00:00`).toLocaleDateString("pt-BR")}` : ""}</td>
                <td className="p-2 text-right">{c["status"] !== "repassado" && c["status"] !== "cancelado" && <Button size="sm" variant="cta" onClick={() => payCommission(c)}>Pagar repasse</Button>}</td></tr>))}</tbody>
          </table></div>)}
      </div>
    </div>
  );
}

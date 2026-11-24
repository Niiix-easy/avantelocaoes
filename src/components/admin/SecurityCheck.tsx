import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

type Item = { nivel: string; tabela: string; problema: string; detalhe: string };

export function SecurityCheck() {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Item[] | null>(null);
  const [at, setAt] = useState<string | null>(null);
  const run = async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc("admin_security_audit");
    setLoading(false);
    if (error) return void toast.error("Não foi possível executar a verificação.");
    setItems((data ?? []) as Item[]); setAt(new Date().toLocaleString("pt-BR"));
  };
  const criticos = items?.filter((i) => i.nivel === "critico").length ?? 0;
  return (
    <div className="space-y-6">
      <h2 className="flex items-center gap-2 text-2xl font-semibold text-primary"><ShieldCheck className="text-accent" />Verificação de segurança</h2>
      <p className="text-sm text-muted-foreground">Confere as regras de acesso do banco de dados: tabelas sem proteção, tabelas sem regras e regras que liberam acesso total. Formulários públicos (orçamento, contato e parceiros) podem aparecer como aviso quando recebem envios abertos.</p>
      <Button variant="cta" onClick={run} disabled={loading}>{loading ? <Loader2 className="animate-spin" /> : <ShieldCheck />}Executar nova verificação</Button>
      {items && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Verificado em {at} — {items.length} ocorrência(s), {criticos} crítica(s).</p>
          {items.length === 0 ? <p className="rounded-lg border bg-card p-5 text-sm">Nenhum problema encontrado.</p> : (
            <ul className="space-y-2">
              {items.map((i, k) => (
                <li key={k} className="rounded-lg border bg-card p-4 shadow-card">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn("rounded px-2 py-0.5 text-xs font-semibold uppercase", i.nivel === "critico" ? "bg-destructive text-destructive-foreground" : "bg-accent text-accent-foreground")}>{i.nivel === "critico" ? "Crítico" : "Aviso"}</span>
                    <span className="font-semibold text-primary">{i.tabela}</span>
                  </div>
                  <p className="mt-1 text-sm">{i.problema}</p>
                  <p className="text-xs text-muted-foreground">{i.detalhe}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

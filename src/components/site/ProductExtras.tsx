import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { availabilityQuery } from "@/lib/queries";
import type { Product } from "@/lib/public-data.functions";

export function ProductExtras({ p }: { p: Product }) {
  const { data: n } = useQuery(availabilityQuery(p.id));
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const local = [p.cidade, p.estado].filter(Boolean).join(", ");
  const hire = async () => {
    if (!user) return navigate({ to: "/auth" });
    const cep = prompt("CEP do local de entrega") ?? "";
    if (!cep) return;
    setBusy(true);
    const c = cep.replace(/\D/g, "");
    const loc = await fetch(`https://viacep.com.br/ws/${c}/json/`).then((r) => r.json() as Promise<{ localidade?: string; uf?: string }>).catch(() => ({} as { localidade?: string; uf?: string }));
    const { error } = await supabase.rpc("direct_hire", { _product_id: p.id, _cidade: loc.localidade ?? "", _estado: loc.uf ?? "", _cep: c });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Pedido criado! Acompanhe em Minha conta.");
    navigate({ to: "/painel" });
  };
  return (
    <div className="space-y-4">
      {n !== undefined && n > 0 && <p className="text-sm font-medium text-primary">{n} {n === 1 ? "unidade disponível" : "unidades disponíveis"} agora</p>}
      {p.contratacao_direta && (n ?? 0) > 0 && <Button variant="cta" size="lg" className="w-full" disabled={busy} onClick={hire}>{busy ? "Processando…" : "Contratar agora"}</Button>}
      {local && <iframe title={`Localização: ${local}`} className="h-48 w-full rounded-lg border" loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(local + ", Brasil")}&output=embed`} />}
    </div>
  );
}

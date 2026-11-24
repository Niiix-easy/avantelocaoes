import { useNavigate } from "@tanstack/react-router";
import { MapPin, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { onlyDigitsCep } from "@/lib/finance";
import type { ProductFilters } from "@/lib/public-data.functions";

export function CepSearch({ basePath, filters }: { basePath: "/catalogo" | "/locacao" | "/venda"; filters: ProductFilters }) {
  const navigate = useNavigate();
  const [cep, setCep] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const c = onlyDigitsCep(cep);
    if (c.length !== 8) { toast.error("Informe um CEP com 8 dígitos"); return; }
    setBusy(true);
    try {
      const r = await fetch(`https://viacep.com.br/ws/${c}/json/`);
      const j = (await r.json()) as { localidade?: string; uf?: string; erro?: boolean };
      if (j.erro || !j.uf) { toast.error("CEP não encontrado"); return; }
      navigate({ to: basePath, search: { ...filters, cidade: j.localidade, estado: j.uf } as never });
    } catch { toast.error("Não foi possível consultar o CEP"); } finally { setBusy(false); }
  };
  const located = filters.cidade || filters.estado;
  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
      <MapPin className="h-4 w-4 text-accent" />
      <Input value={cep} onChange={(e) => setCep(e.target.value)} placeholder="Buscar pelo seu CEP" inputMode="numeric" className="w-44" aria-label="CEP" />
      <Button type="submit" size="sm" variant="secondary" disabled={busy}>{busy ? "Buscando…" : "Buscar perto de mim"}</Button>
      {located && <Button type="button" size="sm" variant="ghost" onClick={() => navigate({ to: basePath, search: { ...filters, cidade: undefined, estado: undefined } as never })}><X />{[filters.cidade, filters.estado].filter(Boolean).join(" – ")}</Button>}
    </form>
  );
}

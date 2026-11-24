import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { analyzePartnerApplication, type PartnerAnalysis } from "@/lib/partner-ai.functions";

const List = ({ title, items }: { title: string; items: string[] }) => items.length ? (
  <div><h3 className="mb-2 font-semibold text-primary">{title}</h3><ul className="list-disc space-y-1 pl-5 text-sm">{items.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
) : null;

export function PartnerAI() {
  const analyze = useServerFn(analyzePartnerApplication);
  const [texto, setTexto] = useState("");
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<PartnerAnalysis | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (texto.trim().length < 20) return void toast.error("Cole o texto do cadastro (mínimo 20 caracteres).");
    setLoading(true);
    try {
      const r = await analyze({ data: { texto } });
      if (r.ok) setRes(r.analise); else toast.error(r.error);
    } catch { toast.error("Não foi possível gerar a análise agora."); }
    finally { setLoading(false); }
  };
  return (
    <div className="space-y-6">
      <h2 className="flex items-center gap-2 text-2xl font-semibold text-primary"><Sparkles className="text-accent" />Análise de cadastro com IA</h2>
      <p className="text-sm text-muted-foreground">Cole o texto de um cadastro de parceiro. A IA resume o perfil e sugere perguntas de acompanhamento. Revise sempre antes de usar.</p>
      <form onSubmit={submit} className="space-y-3">
        <Textarea aria-label="Texto do cadastro" rows={8} maxLength={12000} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Razão social, cidade, quantidade e tipos de containers, mensagem do fornecedor…" />
        <Button type="submit" variant="cta" disabled={loading}>{loading ? <Loader2 className="animate-spin" /> : <Sparkles />}Analisar cadastro</Button>
      </form>
      {res && (
        <div className="space-y-5 rounded-lg border bg-card p-6 shadow-card">
          <div><h3 className="mb-2 font-semibold text-primary">Resumo do perfil</h3><p className="text-sm">{res.resumo}</p></div>
          <List title="Pontos fortes" items={res.pontos_fortes} />
          <List title="Riscos e lacunas" items={res.riscos} />
          <List title="Perguntas de acompanhamento" items={res.perguntas} />
        </div>
      )}
    </div>
  );
}

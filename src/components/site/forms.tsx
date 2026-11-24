import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Loader2, Search } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { categoriesQuery } from "@/lib/queries";
import { UFS } from "@/lib/site";

const selectCls = "flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return <div className={`space-y-1.5 ${className}`}><Label>{label}</Label>{children}</div>;
}
function Success({ title, text, onReset }: { title: string; text: string; onReset: () => void }) {
  return (
    <div className="rounded-lg border bg-card p-8 text-center shadow-card">
      <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
      <h3 className="mt-3 text-2xl font-semibold text-primary">{title}</h3>
      <p className="mt-2 text-muted-foreground">{text}</p>
      <Button variant="outline" className="mt-5" onClick={onReset}>Enviar outra</Button>
    </div>
  );
}
const fd = (e: FormEvent<HTMLFormElement>) => Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
const opt = (s?: string) => (s && s.trim() ? s.trim() : null);

const quoteSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome").max(120),
  email: z.string().trim().email("E-mail inválido").max(160),
  telefone: z.string().trim().min(8, "Telefone inválido").max(30),
  modalidade: z.enum(["locacao", "venda"]),
  quantidade: z.coerce.number().int().min(1).max(500),
});

export function QuoteForm({ productId, defaultTipo, defaultModalidade = "locacao" }: { productId?: string | undefined; defaultTipo?: string | undefined; defaultModalidade?: string | undefined }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const { data: cats = [] } = useQuery(categoriesQuery());
  if (done) return <Success title="Solicitação enviada!" text="Recebemos seu pedido de orçamento. Nossa equipe comercial vai analisar e retornar com uma proposta." onReset={() => setDone(false)} />;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = fd(e);
    const parsed = quoteSchema.safeParse(v);
    if (!parsed.success) return void toast.error(parsed.error.issues[0]?.message ?? "Verifique os campos");
    setLoading(true);
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from("quote_requests").insert({
      ...parsed.data, user_id: u.user?.id ?? null, product_id: productId ?? null,
      empresa: opt(v["empresa"]), tipo_container: opt(v["tipo_container"]), cidade: opt(v["cidade"]), estado: opt(v["estado"]),
      cep: opt(v["cep"]), periodo: opt(v["periodo"]), mensagem: opt(v["mensagem"])?.slice(0, 2000) ?? null,
    });
    setLoading(false);
    if (error) return void toast.error("Não foi possível enviar. Tente novamente.");
    setDone(true);
  };

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-lg border bg-card p-6 shadow-card sm:grid-cols-2">
      <Field label="Nome completo *"><Input name="nome" required maxLength={120} /></Field>
      <Field label="Empresa"><Input name="empresa" maxLength={120} /></Field>
      <Field label="E-mail *"><Input name="email" type="email" required maxLength={160} /></Field>
      <Field label="Telefone / WhatsApp *"><Input name="telefone" required maxLength={30} /></Field>
      <Field label="Modalidade *">
        <select name="modalidade" defaultValue={defaultModalidade === "venda" ? "venda" : "locacao"} className={selectCls}>
          <option value="locacao">Locação</option><option value="venda">Compra</option>
        </select>
      </Field>
      <Field label="Tipo de container">
        <select name="tipo_container" defaultValue={defaultTipo ?? ""} className={selectCls}>
          <option value="">Não sei / quero ajuda</option>
          {cats.map((c) => <option key={c.id} value={c.nome}>{c.nome}</option>)}
        </select>
      </Field>
      <Field label="Quantidade"><Input name="quantidade" type="number" min={1} max={500} defaultValue={1} /></Field>
      <Field label="Período (locação)"><Input name="periodo" placeholder="Ex.: 6 meses" maxLength={60} /></Field>
      <Field label="Cidade de entrega"><Input name="cidade" maxLength={80} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="UF"><select name="estado" className={selectCls} defaultValue=""><option value="">—</option>{UFS.map((u) => <option key={u}>{u}</option>)}</select></Field>
        <Field label="CEP"><Input name="cep" maxLength={9} /></Field>
      </div>
      <Field label="Detalhes da necessidade" className="sm:col-span-2"><Textarea name="mensagem" rows={4} maxLength={2000} /></Field>
      <p className="text-xs text-muted-foreground sm:col-span-2">Ao enviar, você concorda com nossa Política de Privacidade. Usamos seus dados apenas para responder esta solicitação.</p>
      <Button type="submit" variant="cta" size="xl" disabled={loading} className="sm:col-span-2">{loading && <Loader2 className="animate-spin" />}Enviar solicitação</Button>
    </form>
  );
}

const contactSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome").max(120),
  email: z.string().trim().email("E-mail inválido").max(160),
  mensagem: z.string().trim().min(5, "Escreva sua mensagem").max(2000),
});
export function ContactForm() {
  const [loading, setLoading] = useState(false); const [done, setDone] = useState(false);
  if (done) return <Success title="Mensagem enviada!" text="Obrigado pelo contato. Responderemos o mais breve possível." onReset={() => setDone(false)} />;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const v = fd(e); const p = contactSchema.safeParse(v);
    if (!p.success) return void toast.error(p.error.issues[0]?.message ?? "Verifique os campos");
    setLoading(true);
    const { error } = await supabase.from("contact_messages").insert({ ...p.data, telefone: opt(v["telefone"]), assunto: opt(v["assunto"]) });
    setLoading(false); if (error) return void toast.error("Não foi possível enviar."); setDone(true);
  };
  return (
    <form onSubmit={submit} className="grid gap-4 rounded-lg border bg-card p-6 shadow-card sm:grid-cols-2">
      <Field label="Nome *"><Input name="nome" required maxLength={120} /></Field>
      <Field label="E-mail *"><Input name="email" type="email" required maxLength={160} /></Field>
      <Field label="Telefone"><Input name="telefone" maxLength={30} /></Field>
      <Field label="Assunto"><Input name="assunto" maxLength={120} /></Field>
      <Field label="Mensagem *" className="sm:col-span-2"><Textarea name="mensagem" rows={5} required maxLength={2000} /></Field>
      <Button type="submit" variant="cta" size="lg" disabled={loading} className="sm:col-span-2">{loading && <Loader2 className="animate-spin" />}Enviar mensagem</Button>
    </form>
  );
}

const partnerSchema = z.object({
  razao_social: z.string().trim().min(2, "Informe a razão social").max(160),
  cnpj: z.string().trim().regex(/^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/, "CNPJ inválido"),
  responsavel: z.string().trim().min(2, "Informe o responsável").max(120),
  email: z.string().trim().email("E-mail inválido").max(160),
  telefone: z.string().trim().min(8, "Telefone inválido").max(30),
  cidade: z.string().trim().min(2, "Informe a cidade").max(80),
  estado: z.string().length(2, "Selecione a UF"),
});
export function PartnerForm() {
  const [loading, setLoading] = useState(false); const [done, setDone] = useState(false);
  if (done) return <Success title="Cadastro recebido!" text="Seu cadastro está em análise. Entraremos em contato para a etapa de homologação." onReset={() => setDone(false)} />;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const v = fd(e); const p = partnerSchema.safeParse(v);
    if (!p.success) return void toast.error(p.error.issues[0]?.message ?? "Verifique os campos");
    setLoading(true);
    const qtd = parseInt(v["qtd_containers"] ?? "", 10);
    const { error } = await supabase.from("partner_applications").insert({ ...p.data, qtd_containers: Number.isFinite(qtd) ? qtd : null, tipos: opt(v["tipos"]), mensagem: opt(v["mensagem"]) });
    setLoading(false); if (error) return void toast.error("Não foi possível enviar."); setDone(true);
  };
  return (
    <form onSubmit={submit} className="grid gap-4 rounded-lg border bg-card p-6 shadow-card sm:grid-cols-2">
      <Field label="Razão social *"><Input name="razao_social" required maxLength={160} /></Field>
      <Field label="CNPJ *"><Input name="cnpj" required placeholder="00.000.000/0000-00" maxLength={18} /></Field>
      <Field label="Responsável *"><Input name="responsavel" required maxLength={120} /></Field>
      <Field label="E-mail *"><Input name="email" type="email" required maxLength={160} /></Field>
      <Field label="Telefone *"><Input name="telefone" required maxLength={30} /></Field>
      <div className="grid grid-cols-[1fr_90px] gap-4">
        <Field label="Cidade *"><Input name="cidade" required maxLength={80} /></Field>
        <Field label="UF *"><select name="estado" className={selectCls} defaultValue="">{["", ...UFS].map((u) => <option key={u} value={u}>{u || "—"}</option>)}</select></Field>
      </div>
      <Field label="Quantidade de containers"><Input name="qtd_containers" type="number" min={0} /></Field>
      <Field label="Tipos disponíveis"><Input name="tipos" placeholder="Ex.: escritório, marítimo 20'" maxLength={300} /></Field>
      <Field label="Observações" className="sm:col-span-2"><Textarea name="mensagem" rows={4} maxLength={2000} /></Field>
      <Button type="submit" variant="cta" size="lg" disabled={loading} className="sm:col-span-2">{loading && <Loader2 className="animate-spin" />}Enviar cadastro</Button>
    </form>
  );
}

export function SearchBar() {
  const navigate = useNavigate();
  const { data: cats = [] } = useQuery(categoriesQuery());
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const v = fd(e);
    navigate({ to: "/catalogo", search: {
      ...(v["modalidade"] ? { modalidade: v["modalidade"] as "locacao" | "venda" } : {}),
      ...(v["categoria"] ? { categoria: v["categoria"] } : {}),
      ...(v["estado"] ? { estado: v["estado"] } : {}),
      ...(v["cidade"] ? { cidade: v["cidade"] } : {}),
    } });
  };
  return (
    <form onSubmit={submit} className="grid gap-3 rounded-lg bg-card p-4 text-card-foreground shadow-card md:grid-cols-[1.3fr_1fr_1.1fr_0.7fr_auto]">
      <select name="categoria" className={selectCls} aria-label="Tipo de container" defaultValue=""><option value="">Tipo de container</option>{cats.map((c) => <option key={c.id} value={c.slug}>{c.nome}</option>)}</select>
      <select name="modalidade" className={selectCls} aria-label="Locação ou venda" defaultValue=""><option value="">Locação ou venda</option><option value="locacao">Locação</option><option value="venda">Venda</option></select>
      <Input name="cidade" placeholder="Cidade ou CEP" aria-label="Cidade" maxLength={80} />
      <select name="estado" className={selectCls} aria-label="Estado" defaultValue=""><option value="">UF</option>{UFS.map((u) => <option key={u}>{u}</option>)}</select>
      <Button type="submit" variant="cta"><Search />Buscar</Button>
    </form>
  );
}

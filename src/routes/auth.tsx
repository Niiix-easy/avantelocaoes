import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Section } from "@/components/site/PageHero";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/auth")({
  head: () => seo("Entrar", "Acesse sua conta na Avante Locações para acompanhar orçamentos e contratos."),
  component: AuthPage,
});

const GoogleG = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
);

function AuthPage() {
  const [mode, setMode] = useState<"in" | "up" | "forgot">("in");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const email = (f["email"] ?? "").trim(); const password = f["password"] ?? "";
    setLoading(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error; toast.success("Enviamos um link de redefinição para seu e-mail."); setMode("in");
      } else if (mode === "up") {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin, data: { nome: f["nome"] } } });
        if (error) throw error; toast.success("Conta criada! Confirme pelo link enviado ao seu e-mail."); setMode("in");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error; navigate({ to: "/painel" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao autenticar");
    } finally { setLoading(false); }
  };

  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (r.error) return void toast.error("Não foi possível entrar com Google");
    if (r.redirected) return;
    navigate({ to: "/painel" });
  };

  return (
    <Section muted>
      <div className="mx-auto max-w-md rounded-lg border bg-card p-8 shadow-card">
        <h1 className="text-3xl font-bold uppercase text-primary">{mode === "up" ? "Criar conta" : mode === "forgot" ? "Recuperar senha" : "Entrar"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Área do cliente e do parceiro Avante.</p>
        {mode !== "forgot" && (
          <>
            <Button type="button" variant="outline" onClick={google} className="mt-6 w-full border-[#747775] bg-[#FFFFFF] text-[#1F1F1F] hover:bg-[#FFFFFF]/90"><GoogleG />Continuar com Google</Button>
            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />ou<span className="h-px flex-1 bg-border" /></div>
          </>
        )}
        <form onSubmit={submit} className={`space-y-4 ${mode === "forgot" ? "mt-6" : ""}`}>
          {mode === "up" && <div className="space-y-1.5"><Label>Nome</Label><Input name="nome" required maxLength={120} /></div>}
          <div className="space-y-1.5"><Label>E-mail</Label><Input name="email" type="email" required /></div>
          {mode !== "forgot" && <div className="space-y-1.5"><Label>Senha</Label><Input name="password" type="password" required minLength={8} /></div>}
          <Button type="submit" variant="cta" className="w-full" disabled={loading}>{loading && <Loader2 className="animate-spin" />}{mode === "up" ? "Criar conta" : mode === "forgot" ? "Enviar link" : "Entrar"}</Button>
        </form>
        <div className="mt-5 flex justify-between text-sm">
          {mode === "in" ? <><button className="text-accent hover:underline" onClick={() => setMode("up")}>Criar conta</button><button className="text-muted-foreground hover:underline" onClick={() => setMode("forgot")}>Esqueci a senha</button></>
            : <button className="text-accent hover:underline" onClick={() => setMode("in")}>Já tenho conta</button>}
        </div>
      </div>
    </Section>
  );
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { Section } from "@/components/site/PageHero";
import { seo } from "@/lib/site";
export const Route = createFileRoute("/reset-password")({
  head: () => seo("Redefinir senha", "Defina uma nova senha para sua conta Avante Locações."),
  component: () => {
    const [loading, setLoading] = useState(false); const navigate = useNavigate();
    const submit = async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault(); const password = String(new FormData(e.currentTarget).get("password") ?? "");
      setLoading(true); const { error } = await supabase.auth.updateUser({ password }); setLoading(false);
      if (error) return void toast.error(error.message); toast.success("Senha atualizada!"); navigate({ to: "/painel" });
    };
    return (
      <Section muted>
        <form onSubmit={submit} className="mx-auto max-w-md space-y-4 rounded-lg border bg-card p-8 shadow-card">
          <h1 className="text-3xl font-bold uppercase text-primary">Nova senha</h1>
          <div className="space-y-1.5"><Label>Nova senha</Label><Input name="password" type="password" required minLength={8} /></div>
          <Button type="submit" variant="cta" className="w-full" disabled={loading}>Salvar senha</Button>
        </form>
      </Section>
    );
  },
});

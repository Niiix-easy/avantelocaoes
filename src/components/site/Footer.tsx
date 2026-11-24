import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { COMPANY } from "@/lib/site";
import { Logo } from "./Logo";
import { SocialLinks } from "./Social";

const cols = [
  { t: "Soluções", l: [["/locacao","Containers para locação"],["/venda","Containers à venda"],["/catalogo","Catálogo completo"],["/categorias","Categorias"]] },
  { t: "Empresa", l: [["/sobre","Sobre a Avante"],["/como-funciona","Como funciona"],["/parceiro","Seja um parceiro"],["/faq","Perguntas frequentes"]] },
  { t: "Atendimento", l: [["/atendimento","Central de atendimento"],["/contato","Contato"],["/orcamento","Solicitar orçamento"],["/auth","Área do cliente"]] },
  { t: "Legal", l: [["/privacidade","Política de privacidade"],["/termos","Termos de uso"],["/cookies","Política de cookies"]] },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto bg-primary text-primary-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="space-y-4">
          <Logo inverted />
          <p className="max-w-xs text-sm text-primary-foreground/70">Locação e venda de containers para empresas, obras, agronegócio e pessoas físicas em todo o Brasil.</p>
          <p className="flex gap-2 text-sm text-primary-foreground/70"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{COMPANY.endereco}, CEP {COMPANY.cep}</p>
          <SocialLinks className="text-primary-foreground/80" />
        </div>
        {cols.map((c) => (
          <div key={c.t}>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent">{c.t}</h4>
            <ul className="space-y-2">
              {c.l.map(([to, label]) => (
                <li key={to}><Link to={to} className="text-sm text-primary-foreground/75 hover:text-primary-foreground">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-sidebar-border">
        <div className="container-page flex flex-col justify-between gap-2 py-5 text-xs text-primary-foreground/60 md:flex-row">
          <span>© {new Date().getFullYear()} {COMPANY.nome}. Todos os direitos reservados.</span>
          <span>Sede em Sinop – MT · Atendimento nacional</span>
        </div>
      </div>
    </footer>
  );
}

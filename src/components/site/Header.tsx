import { Link } from "@tanstack/react-router";
import { Menu, User, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { NAV } from "@/lib/site";
import { useAuth } from "@/hooks/use-auth";
import { Logo } from "./Logo";

export function Header() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-50 bg-primary text-primary-foreground shadow-card">
      <div className="h-1 stripe-bar" />
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo inverted />
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
              className="rounded-md px-3 py-2 text-sm font-medium text-primary-foreground/80 transition-colors hover:text-primary-foreground data-[status=active]:text-accent">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Button asChild variant="hero-outline" size="sm"><Link to={user ? "/painel" : "/auth"}><User />{user ? "Minha conta" : "Entrar"}</Link></Button>
          <Button asChild variant="cta" size="sm"><Link to="/orcamento">Solicitar orçamento</Link></Button>
        </div>
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Abrir menu">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="border-t border-sidebar-border lg:hidden">
          <nav className="container-page flex flex-col py-3">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="py-2.5 text-primary-foreground/85">{n.label}</Link>
            ))}
            <div className="mt-3 flex gap-2">
              <Button asChild variant="hero-outline" className="flex-1"><Link to={user ? "/painel" : "/auth"} onClick={() => setOpen(false)}>{user ? "Minha conta" : "Entrar"}</Link></Button>
              <Button asChild variant="cta" className="flex-1"><Link to="/orcamento" onClick={() => setOpen(false)}>Orçamento</Link></Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

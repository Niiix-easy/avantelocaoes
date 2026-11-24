import type { ReactNode } from "react";
export function PageHero({ eyebrow, title, subtitle, children }: { eyebrow?: string; title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute inset-0 corrugated opacity-40" />
      <div className="container-page relative py-14 md:py-20 animate-rise">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="max-w-3xl text-4xl font-bold uppercase md:text-6xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-lg text-primary-foreground/75">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
export function Section({ children, muted, className = "" }: { children: ReactNode; muted?: boolean; className?: string }) {
  return <section className={`${muted ? "bg-secondary" : ""} py-16 md:py-20 ${className}`}><div className="container-page">{children}</div></section>;
}
export function SectionTitle({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-10 max-w-2xl">
      {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h2 className="text-3xl font-bold uppercase text-primary md:text-4xl">{title}</h2>
      {subtitle && <p className="mt-3 text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

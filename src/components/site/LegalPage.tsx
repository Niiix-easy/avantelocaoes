import { PageHero, Section } from "./PageHero";
export function LegalPage({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <>
      <PageHero eyebrow="Documentos legais" title={title} subtitle="Versão preliminar — sujeita a revisão jurídica antes da publicação oficial." />
      <Section>
        <div className="max-w-3xl space-y-8">
          {sections.map(([h, t]) => (<div key={h}><h2 className="text-2xl font-semibold text-primary">{h}</h2><p className="mt-2 leading-relaxed text-muted-foreground">{t}</p></div>))}
        </div>
      </Section>
    </>
  );
}

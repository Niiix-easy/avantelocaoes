import { createFileRoute } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { ContactForm } from "@/components/site/forms";
import { ContactChannels } from "@/components/site/ContactChannels";
import { PageHero, Section } from "@/components/site/PageHero";
import { COMPANY, seo } from "@/lib/site";
export const Route = createFileRoute("/contato")({
  head: () => seo("Contato", "Fale com a Avante Locações. Sede em Sinop – MT, atendimento em todo o Brasil."),
  component: () => (
    <>
      <PageHero eyebrow="Contato" title="Fale com a Avante" subtitle="Envie sua mensagem e nossa equipe responde o quanto antes." />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div className="space-y-4">
            <div className="rounded-lg border bg-card p-6 shadow-card">
              <MapPin className="h-6 w-6 text-accent" />
              <h2 className="mt-2 text-xl font-semibold text-primary">Sede</h2>
              <p className="text-muted-foreground">{COMPANY.endereco}<br />CEP {COMPANY.cep}</p>
            </div>
            <ContactChannels />
            <iframe title="Mapa da sede" className="h-64 w-full rounded-lg border" loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(`Bella Vista, Sinop MT ${COMPANY.cep}`)}&output=embed`} />
          </div>
          <ContactForm />
        </div>
      </Section>
    </>
  ),
});

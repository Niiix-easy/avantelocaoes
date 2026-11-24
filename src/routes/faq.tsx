import { createFileRoute } from "@tanstack/react-router";
import { FaqList } from "@/components/site/FaqList";
import { PageHero, Section } from "@/components/site/PageHero";
import { seo } from "@/lib/site";
export const Route = createFileRoute("/faq")({
  head: () => seo("Perguntas frequentes", "Respostas sobre locação, venda, frete, prazos e parceria na Avante Locações."),
  component: () => (<><PageHero eyebrow="FAQ" title="Perguntas frequentes" /><Section><div className="max-w-3xl"><FaqList /></div></Section></>),
});

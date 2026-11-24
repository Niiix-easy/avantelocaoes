import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQ } from "@/lib/site";
export function FaqList({ limit }: { limit?: number }) {
  return (
    <Accordion type="single" collapsible className="rounded-lg border bg-card px-5">
      {FAQ.slice(0, limit).map((f, i) => (
        <AccordionItem key={i} value={`f${i}`}>
          <AccordionTrigger className="text-left text-base font-semibold text-primary">{f.q}</AccordionTrigger>
          <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

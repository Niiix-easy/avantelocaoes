import { Mail, MessageCircle, Phone } from "lucide-react";
import { whatsappLink } from "@/lib/finance";
import { SocialLinks, useSettings } from "./Social";

export function ContactChannels() {
  const s = useSettings();
  const wa = whatsappLink(s?.whatsapp, "Olá! Vim pelo site da Avante Locações.");
  const has = s && (s.telefone || s.email || wa || s.instagram || s.facebook || s.tiktok || s.youtube || s.linkedin);
  if (!has) return null;
  return (
    <div className="space-y-3 rounded-lg border bg-card p-6 shadow-card">
      <h2 className="text-xl font-semibold text-primary">Canais oficiais</h2>
      {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm hover:text-accent"><MessageCircle className="h-4 w-4 text-accent" />WhatsApp {s?.whatsapp}</a>}
      {s?.telefone && <a href={`tel:${s.telefone.replace(/\D/g, "")}`} className="flex items-center gap-2 text-sm hover:text-accent"><Phone className="h-4 w-4 text-accent" />{s.telefone}</a>}
      {s?.email && <a href={`mailto:${s.email}`} className="flex items-center gap-2 text-sm hover:text-accent"><Mail className="h-4 w-4 text-accent" />{s.email}</a>}
      <SocialLinks className="pt-1 text-primary" />
    </div>
  );
}

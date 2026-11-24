import { useQuery } from "@tanstack/react-query";
import { Facebook, Instagram, Linkedin, MessageCircle, Youtube } from "lucide-react";
import { useEffect } from "react";
import { settingsQuery } from "@/lib/queries";
import { whatsappLink } from "@/lib/finance";
import type { SiteSettings } from "@/lib/public-data.functions";
import { cn } from "@/lib/utils";

function TikTok({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden><path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.6c.27 0 .53.04.77.12V9.77a5.7 5.7 0 0 0-.77-.05A5.69 5.69 0 1 0 15.54 15.4V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.24-1.48Z" /></svg>;
}

export const SOCIALS = [
  { key: "instagram", label: "Instagram", Icon: Instagram },
  { key: "facebook", label: "Facebook", Icon: Facebook },
  { key: "tiktok", label: "TikTok", Icon: TikTok },
  { key: "youtube", label: "YouTube", Icon: Youtube },
  { key: "linkedin", label: "LinkedIn", Icon: Linkedin },
] as const;

export function useSettings() {
  return useQuery(settingsQuery()).data ?? null;
}

export function SocialLinks({ className, settings }: { className?: string; settings?: SiteSettings | null }) {
  const fetched = useSettings();
  const s = settings ?? fetched;
  const wa = whatsappLink(s?.whatsapp);
  const items = SOCIALS.filter((x) => s?.[x.key]);
  if (!items.length && !wa) return null;
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {items.map(({ key, label, Icon }) => (
        <a key={key} href={s![key]!} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid h-9 w-9 place-items-center rounded-full border border-current/30 transition-colors hover:bg-accent hover:text-accent-foreground">
          <Icon className="h-4 w-4" />
        </a>
      ))}
      {wa && <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-9 w-9 place-items-center rounded-full border border-current/30 hover:bg-accent hover:text-accent-foreground"><MessageCircle className="h-4 w-4" /></a>}
    </div>
  );
}

export function WhatsAppFloat() {
  const s = useSettings();
  const wa = whatsappLink(s?.whatsapp, "Olá! Vim pelo site da Avante Locações.");
  if (!wa) return null;
  return (
    <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp"
      className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-accent text-accent-foreground shadow-card transition-transform hover:scale-105">
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}

export function Analytics() {
  const s = useSettings();
  const id = s?.ga_id?.trim();
  useEffect(() => {
    if (!id || !/^G-[A-Z0-9]+$/.test(id) || document.getElementById("ga-src")) return;
    const sc = document.createElement("script");
    sc.id = "ga-src"; sc.async = true; sc.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.appendChild(sc);
    const w = window as unknown as { dataLayer: unknown[]; gtag: (...a: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag() { w.dataLayer.push(arguments); };
    w.gtag("js", new Date()); w.gtag("config", id);
  }, [id]);
  return null;
}

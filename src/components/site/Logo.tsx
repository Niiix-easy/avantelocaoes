import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function Logo({ inverted = false, className }: { inverted?: boolean; className?: string }) {
  return (
    <Link to="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label="Avante Locações — início">
      <span className="relative grid h-9 w-9 place-items-center rounded-md bg-accent text-accent-foreground shadow-cta">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 20 L12 4 L21 20" /><path d="M7.5 14 H16.5" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-2xl font-bold tracking-wide", inverted ? "text-primary-foreground" : "text-primary")}>AVANTE</span>
        <span className={cn("font-display text-[0.65rem] font-semibold tracking-[0.42em]", inverted ? "text-primary-foreground/70" : "text-muted-foreground")}>LOCAÇÕES</span>
      </span>
    </Link>
  );
}

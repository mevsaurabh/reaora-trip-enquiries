import { Link } from "@tanstack/react-router";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="REAORA Travels home">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="9" className="fill-primary" />
        <path d="M7 22 L14 10 L18 17 L21 13 L25 22 Z" className="fill-primary-foreground" />
        <circle cx="22" cy="9" r="2.4" className="fill-primary-foreground" />
      </svg>
      <span className={`font-display text-lg font-bold tracking-tight ${light ? "text-navy-foreground" : "text-secondary"}`}>
        REAORA<span className="text-primary"> Travels</span>
      </span>
    </Link>
  );
}

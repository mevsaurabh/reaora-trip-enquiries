import { Link } from "@tanstack/react-router";
import { IMAGES } from "@/lib/images";

/**
 * RIAORA Travels brand lockup: the logo icon plus the wordmark set as live text,
 * so it stays crisp at header and footer sizes. `light` is for dark (navy) surfaces.
 */
export function Logo({ light = false, large = false }: { light?: boolean; large?: boolean }) {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5"
      aria-label="RIAORA Travels home"
    >
      <img
        src={IMAGES.logoIcon}
        alt=""
        aria-hidden="true"
        className={`shrink-0 rounded-[22%] ring-navy-foreground/30 ${light ? "ring-1" : "dark:ring-1"} ${large ? "size-12" : "size-9"}`}
        width={132}
        height={132}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight ${
            large ? "text-2xl" : "text-xl"
          } ${light ? "text-navy-foreground" : "text-heading"}`}
        >
          RIA<span className="text-primary">O</span>RA
        </span>
        <span
          className={`mt-1 font-display font-semibold uppercase tracking-[0.3em] text-primary ${
            large ? "text-xs" : "text-[10px]"
          }`}
        >
          Travels
        </span>
      </span>
    </Link>
  );
}

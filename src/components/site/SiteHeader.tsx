import { Link } from "@tanstack/react-router";
import { Menu, UserRound } from "lucide-react";
import { useSession } from "@/hooks/use-session";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/trips", label: "Explore Trips" },
  { to: "/destinations", label: "Destinations" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const session = useSession();
  const signedIn = !!session;
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-heading data-[status=active]:text-primary"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />
          {session !== undefined && (
            <Button asChild variant="ghost" className="hidden rounded-full sm:inline-flex">
              {signedIn ? <Link to="/account"><UserRound />My account</Link> : <Link to="/login">Log in</Link>}
            </Button>
          )}
          <Button asChild className="hidden rounded-full sm:inline-flex">
            <Link to="/plan">Plan Your Trip</Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-background">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <nav className="mt-10 flex flex-col gap-1">
                {NAV.map((n) => (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setOpen(false)}
                    activeOptions={{ exact: n.to === "/" }}
                    className="rounded-lg px-3 py-3 text-base font-medium text-heading data-[status=active]:text-primary"
                  >
                    {n.label}
                  </Link>
                ))}
                <Link
                  to={signedIn ? "/account" : "/login"}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-base font-medium text-heading data-[status=active]:text-primary"
                >
                  {signedIn ? "My account" : "Log in"}
                </Link>
                <ThemeToggle row />
                <Button asChild className="mt-4 rounded-full">
                  <Link to="/plan" onClick={() => setOpen(false)}>Plan Your Trip</Link>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

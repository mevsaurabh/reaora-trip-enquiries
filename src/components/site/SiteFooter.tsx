import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Mail, MapPin, MessageCircle } from "lucide-react";
import { SITE, whatsappLink } from "@/lib/site";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light large />
          <p className="mt-4 max-w-sm text-sm text-navy-foreground/70">{SITE.philosophy} Group trips, tour packages, hotels and taxis — planned by people who love travelling together.</p>
          <p className="mt-4 font-display text-lg font-semibold text-primary">{SITE.tagline}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-navy-foreground/60">Explore</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/trips" className="hover:text-primary">Upcoming trips</Link></li>
            <li><Link to="/destinations" className="hover:text-primary">Destinations</Link></li>
            <li><Link to="/services" className="hover:text-primary">Services</Link></li>
            <li><Link to="/plan" className="hover:text-primary">Customised trips</Link></li>
            <li><Link to="/about" className="hover:text-primary">About us</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-navy-foreground/60">Get in touch</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li><a href={whatsappLink()} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-primary"><MessageCircle className="size-4" />{SITE.phoneDisplay}</a></li>
            <li><a href={`mailto:${SITE.email}`} className="flex items-center gap-2 hover:text-primary"><Mail className="size-4" />{SITE.email}</a></li>
            <li className="flex items-center gap-2"><MapPin className="size-4" />{SITE.location}</li>
            <li className="flex gap-3 pt-1">
              <a href={SITE.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:text-primary"><Instagram className="size-5" /></a>
              <a href={SITE.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="hover:text-primary"><Facebook className="size-5" /></a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-foreground/10 py-5 text-center text-xs text-navy-foreground/50">
        © {new Date().getFullYear()} RIAORA Travels. All rights reserved. · <Link to="/admin" className="hover:text-primary">Admin</Link>
      </div>
    </footer>
  );
}

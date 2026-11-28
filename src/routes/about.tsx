import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, Eye, HeartHandshake, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/PageHero";
import { SITE } from "@/lib/site";
import rishikesh from "@/assets/rishikesh.jpg.asset.json";
import hero from "@/assets/hero.jpg.asset.json";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — RIAORA Travels" },
      { name: "description", content: "Our story, philosophy and travel community. Rediscover yourself through every journey." },
      { property: "og:title", content: "About Us — RIAORA Travels" },
      { property: "og:description", content: "Our story, philosophy and travel community. Rediscover yourself through every journey." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const PILLARS = [
  { icon: Compass, title: "Our philosophy", text: SITE.philosophy + " Every trip is a chance to slow down, look around and meet someone new." },
  { icon: Target, title: "Our mission", text: "To make travel easy, safe and joyful — so anyone can explore India with a group that feels like family." },
  { icon: Eye, title: "Our vision", text: "A community of travellers who started as strangers and stayed as friends." },
  { icon: HeartHandshake, title: "Why RIAORA", text: "Honest planning, caring coordinators and trips designed around people, not just places." },
];

function About() {
  return (
    <>
      <PageHero eyebrow="About us" title={SITE.philosophy} subtitle={SITE.tagline} image={rishikesh.url} />
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Our story</p>
          <h2 className="mt-2 text-3xl font-bold text-secondary md:text-4xl">We bring strangers together and turn them into friends.</h2>
          <p className="mt-4 text-muted-foreground">RIAORA Travels started with a simple idea: travel is better together. From a weekend to Khajuraho to a week in the mountains, we plan journeys where people share stories, sunsets and laughter.</p>
          <p className="mt-3 text-muted-foreground">Whether you're joining alone, with friends or with family, we take care of travel, stays and every little detail — you just show up and enjoy.</p>
        </div>
        <img src={hero.url} alt="RIAORA travellers together" loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-card" />
      </section>
      <section className="bg-muted py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {PILLARS.map((p) => (
            <div key={p.title} className="rounded-3xl bg-card p-6">
              <p.icon className="size-8 text-primary" />
              <h3 className="mt-4 text-lg font-semibold text-secondary">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h2 className="text-3xl font-bold text-secondary">Join our travel community</h2>
        <p className="mt-3 text-muted-foreground">Our next group is waiting for you.</p>
        <Button asChild size="lg" className="mt-6 rounded-full"><Link to="/trips">Explore trips</Link></Button>
      </section>
    </>
  );
}

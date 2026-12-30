import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { HeartHandshake, ShieldCheck, Star, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TripCard } from "@/components/site/TripCard";
import { testimonialsQuery, tripsQuery } from "@/lib/trip-queries";
import { SERVICES } from "@/lib/services";
import { SITE } from "@/lib/site";
import { IMAGES } from "@/lib/images";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RIAORA Travels — Group Trips & Tour Packages" },
      {
        name: "description",
        content:
          "Discover places, create memories and find your people with RIAORA group trips, tour packages, hotels and taxis.",
      },
      { property: "og:title", content: "RIAORA Travels — Group Trips & Tour Packages" },
      { property: "og:description", content: "Discover places. Create memories. Find your people." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(tripsQuery),
      context.queryClient.ensureQueryData(testimonialsQuery),
    ]);
  },
  component: Home,
});

const WHY = [
  {
    icon: Users,
    title: "Travel with your people",
    text: "Join solo, leave with friends. Our groups are friendly, curated and fun.",
  },
  {
    icon: ShieldCheck,
    title: "Safe & well-organised",
    text: "Verified stays, trusted drivers and a coordinator on every trip.",
  },
  { icon: Wallet, title: "Honest pricing", text: "Clear inclusions and exclusions. No surprises along the way." },
  {
    icon: HeartHandshake,
    title: "Made around you",
    text: "From weekend getaways to custom family holidays — we plan it your way.",
  },
];

function Home() {
  const { data: trips } = useSuspenseQuery(tripsQuery);
  const { data: testimonials } = useSuspenseQuery(testimonialsQuery);
  const featured = trips.filter((t) => t.featured).slice(0, 3);
  const destinations = Array.from(new Map(trips.map((t) => [t.destination, t])).values()).slice(0, 5);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy text-navy-foreground">
        <img
          src={IMAGES.hero}
          alt="Friends travelling together at sunrise in the mountains"
          width={1536}
          height={1024}
          fetchPriority="high"
          className="absolute inset-0 z-0 size-full object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 z-10 bg-hero-overlay" />
        <div className="relative z-20 mx-auto flex min-h-[85vh] max-w-7xl flex-col justify-end px-4 pb-20 pt-32 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">{SITE.tagline}</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-tight sm:text-6xl">
            Discover Places. Create Memories. <span className="text-primary">Find Your People.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-navy-foreground/80">
            {SITE.philosophy} Group trips, cultural journeys and custom holidays across India.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full px-7">
              <Link to="/trips">Explore Trips</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-navy-foreground/40 bg-transparent px-7 text-navy-foreground hover:bg-navy-foreground hover:text-navy"
            >
              <Link to="/plan">Plan Your Trip</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Upcoming</p>
            <h2 className="mt-2 text-3xl font-bold text-heading md:text-4xl">Featured group trips</h2>
          </div>
          <Link to="/trips" className="text-sm font-semibold text-primary hover:underline">
            See all trips →
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((t) => (
            <TripCard key={t.id} trip={t} />
          ))}
        </div>
      </section>

      <section className="bg-muted py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Popular destinations</p>
              <h2 className="mt-2 text-3xl font-bold text-heading md:text-4xl">Where shall we go next?</h2>
            </div>
          </div>
          <div className="mt-10 grid auto-rows-[220px] gap-4 md:grid-cols-4">
            {destinations.map((d, i) => (
              <Link
                key={d.destination}
                to="/trips/$slug"
                params={{ slug: d.slug }}
                className={`group relative overflow-hidden rounded-3xl ${i === 0 ? "md:col-span-2 md:row-span-2" : ""}`}
              >
                <img
                  src={d.cover_image}
                  alt={d.destination}
                  loading="eager"
                  width={1200}
                  height={800}
                  className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-navy/70 via-navy/10 to-transparent" />
                <span className="absolute bottom-5 left-5 font-display text-2xl font-semibold text-navy-foreground">
                  {d.destination}
                </span>
              </Link>
            ))}
            <Link to="/plan" className="group relative overflow-hidden rounded-3xl md:col-span-4">
              <img
                src={IMAGES.hero}
                alt="RIAORA travellers together on a group trip"
                loading="lazy"
                className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-hero-overlay" />
              <span className="absolute bottom-5 left-5 font-display text-2xl font-semibold text-navy-foreground">
                Plan your next adventure →
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Our services</p>
        <h2 className="mt-2 text-3xl font-bold text-heading md:text-4xl">Everything for your journey</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s) => (
            <Link
              key={s.id}
              to="/services"
              hash={s.id}
              className="rounded-3xl border border-border bg-card p-6 transition-shadow hover:shadow-card"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary">
                <s.icon className="size-6" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-heading">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-navy py-20 text-navy-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Why RIAORA</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-bold md:text-4xl">Strangers at the start. Friends by the end.</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w) => (
              <div key={w.title}>
                <w.icon className="size-8 text-primary" />
                <h3 className="mt-4 text-lg font-semibold">{w.title}</h3>
                <p className="mt-2 text-sm text-navy-foreground/70">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Travel community</p>
          <h2 className="mt-2 text-3xl font-bold text-heading md:text-4xl">What our travellers say</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.id} className="rounded-3xl bg-card p-6 shadow-card">
                <div className="flex gap-0.5 text-primary">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="size-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 text-heading">“{t.review}”</blockquote>
                <figcaption className="mt-4 text-sm font-semibold text-muted-foreground">
                  {t.customer_name}
                  {t.city ? ` · ${t.city}` : ""}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary p-10 text-primary-foreground md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-bold">Have a trip in mind?</h2>
            <p className="mt-2 text-primary-foreground/90">Tell us where you want to go — we'll plan the rest.</p>
          </div>
          <Button asChild size="lg" variant="secondary" className="rounded-full px-7">
            <Link to="/plan">Plan Your Trip</Link>
          </Button>
        </div>
      </section>
    </>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PageHero } from "@/components/site/PageHero";
import { tripsQuery } from "@/lib/trip-queries";
import khajuraho from "@/assets/khajuraho.jpg.asset.json";

export const Route = createFileRoute("/destinations")({
  head: () => ({
    meta: [
      { title: "Destinations — RIAORA Travels" },
      { name: "description", content: "Places and experiences we travel to: Varanasi, Khajuraho, Rishikesh, Manali, Goa and more." },
      { property: "og:title", content: "Destinations — RIAORA Travels" },
      { property: "og:description", content: "Places and experiences we travel to: Varanasi, Khajuraho, Rishikesh, Manali, Goa and more." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(tripsQuery),
  component: Destinations,
});

function Destinations() {
  const { data: trips } = useSuspenseQuery(tripsQuery);
  const groups = Array.from(
    trips.reduce((m, t) => m.set(t.destination, [...(m.get(t.destination) ?? []), t]), new Map<string, typeof trips>()),
  );
  return (
    <>
      <PageHero eyebrow="Destinations" title="Places that stay with you" subtitle="Spiritual cities, ancient temples, mountains and beaches — each with a story to share." image={khajuraho.url} />
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-2">
        {groups.map(([name, list]) => {
          const first = list[0]!;
          return (
            <article key={name} className="overflow-hidden rounded-3xl bg-card shadow-card">
              <img src={first.cover_image} alt={name} loading="lazy" className="aspect-[16/9] w-full object-cover" />
              <div className="p-6">
                <h2 className="text-2xl font-bold text-secondary">{name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{first.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {list.map((t) => (
                    <Link key={t.id} to="/trips/$slug" params={{ slug: t.slug }} className="rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-secondary hover:bg-primary hover:text-primary-foreground">{t.title} →</Link>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}

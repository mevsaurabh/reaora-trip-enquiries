import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { SERVICES } from "@/lib/services";
import goa from "@/assets/goa.jpg.asset.json";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Our Services — RIAORA Travels" },
      { name: "description", content: "Tour packages, hotel booking, car rental and taxis, and fully customised trips from RIAORA Travels." },
      { property: "og:title", content: "Our Services — RIAORA Travels" },
      { property: "og:description", content: "Tour packages, hotel booking, car rental and taxis, and fully customised trips from RIAORA Travels." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Services,
});

function Services() {
  return (
    <>
      <PageHero eyebrow="Our services" title="One team for your whole journey" subtitle="Packages, stays, cabs or a trip built from scratch — just tell us what you need." image={goa.url} />
      <section className="mx-auto max-w-7xl space-y-8 px-4 py-16 sm:px-6">
        {SERVICES.map((s) => (
          <article key={s.id} id={s.id} className="grid scroll-mt-24 gap-8 rounded-3xl bg-card p-6 shadow-card md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:p-10">
            <div>
              <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-primary"><s.icon className="size-7" /></span>
              <h2 className="mt-5 text-3xl font-bold text-secondary">{s.title}</h2>
              <p className="mt-3 text-muted-foreground">{s.text}</p>
            </div>
            <div>
              <h3 className="mb-4 font-semibold text-secondary">Enquire about {s.title.toLowerCase()}</h3>
              <EnquiryForm kind="service" showTravelFields={s.id === "customized-trips"} defaultMessage={`Service: ${s.title}\n`} submitLabel="Send enquiry" />
            </div>
          </article>
        ))}
      </section>
    </>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import type { Faq, ItineraryDay } from "@/lib/site";

type Trip = Database["public"]["Tables"]["trips"]["Row"];

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — RIAORA Travels" },
      { name: "description", content: "RIAORA Travels admin dashboard." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin — RIAORA Travels" },
      { property: "og:description", content: "RIAORA Travels admin dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function useSession() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    supabase.auth.getSession().then(({ data: d }) => setSession(d.session));
    return () => data.subscription.unsubscribe();
  }, []);
  return session;
}

function AdminPage() {
  const session = useSession();
  const userId = session?.user.id;
  const roleQ = useQuery({
    queryKey: ["is-admin", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId!).eq("role", "admin").maybeSingle();
      return !!data;
    },
  });

  if (session === undefined) return <Shell><p className="text-muted-foreground">Loading…</p></Shell>;
  if (!session) return <Shell><SignIn /></Shell>;
  if (roleQ.isLoading) return <Shell><p className="text-muted-foreground">Checking access…</p></Shell>;
  if (!roleQ.data)
    return (
      <Shell>
        <h1 className="text-2xl font-bold text-secondary">No admin access</h1>
        <p className="mt-2 text-muted-foreground">You're signed in as {session.user.email}, but this account isn't an admin.</p>
        <Button className="mt-6 rounded-full" variant="outline" onClick={() => supabase.auth.signOut()}>Sign out</Button>
      </Shell>
    );
  return <Dashboard email={session.user.email ?? ""} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-md px-4 py-20">{children}</div>;
}

function SignIn() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "");
    const password = String(fd.get("password") ?? "");
    setBusy(true);
    setMsg("");
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      setMsg(error ? error.message : "Check your email to confirm your account, then sign in.");
    }
    setBusy(false);
  }
  return (
    <div className="rounded-3xl bg-card p-8 shadow-card">
      <h1 className="text-2xl font-bold text-secondary">{mode === "in" ? "Admin sign in" : "Create admin account"}</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div><Label htmlFor="admin-email">Email</Label><Input id="admin-email" name="email" type="email" required className="mt-1.5" /></div>
        <div><Label htmlFor="admin-password">Password</Label><Input id="admin-password" name="password" type="password" minLength={8} required className="mt-1.5" /></div>
        {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
        <Button type="submit" disabled={busy} className="w-full rounded-full">{mode === "in" ? "Sign in" : "Create account"}</Button>
      </form>
      <button type="button" className="mt-4 text-sm text-primary hover:underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
        {mode === "in" ? "First time? Create your account" : "Already have an account? Sign in"}
      </button>
    </div>
  );
}

function Dashboard({ email }: { email: string }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-secondary">Admin dashboard</h1>
          <p className="text-sm text-muted-foreground">Signed in as {email}</p>
        </div>
        <Button variant="outline" className="rounded-full" onClick={() => supabase.auth.signOut()}>Sign out</Button>
      </div>
      <Tabs defaultValue="enquiries" className="mt-8">
        <TabsList>
          <TabsTrigger value="enquiries">Enquiries</TabsTrigger>
          <TabsTrigger value="trips">Trips</TabsTrigger>
          <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
        </TabsList>
        <TabsContent value="enquiries"><Enquiries /></TabsContent>
        <TabsContent value="trips"><Trips /></TabsContent>
        <TabsContent value="testimonials"><Testimonials /></TabsContent>
      </Tabs>
    </div>
  );
}

const STATUSES = ["new", "contacted", "quoted", "booked", "closed"];

function Enquiries() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-enquiries"],
    queryFn: async () => {
      const { data, error } = await supabase.from("enquiries").select("*, trips(title)").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const update = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("enquiries").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-enquiries"] }),
  });
  if (q.isLoading) return <p className="py-6 text-muted-foreground">Loading…</p>;
  if (!q.data?.length) return <p className="py-6 text-muted-foreground">No enquiries yet.</p>;
  return (
    <div className="mt-4 space-y-3">
      {q.data.map((e) => (
        <div key={e.id} className="grid gap-3 rounded-2xl bg-card p-5 shadow-card md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-secondary">{e.name}</span>
              <span className="rounded-full bg-accent px-2 py-0.5 text-xs capitalize">{e.kind}</span>
              {e.trips?.title && <span className="text-sm text-primary">{e.trips.title}</span>}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              <a href={`tel:${e.phone}`} className="hover:text-primary">{e.phone}</a>{e.email ? ` · ${e.email}` : ""} · {e.travellers} traveller{e.travellers === 1 ? "" : "s"}
            </p>
            {(e.destination || e.travel_dates || e.budget) && (
              <p className="mt-1 text-sm text-muted-foreground">{[e.destination, e.travel_dates, e.budget].filter(Boolean).join(" · ")}</p>
            )}
            {e.message && <p className="mt-2 whitespace-pre-line text-sm">{e.message}</p>}
            <p className="mt-2 text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString("en-IN")}</p>
          </div>
          <select aria-label="Status" className="h-9 rounded-full border border-input bg-background px-3 text-sm capitalize" value={e.status} onChange={(ev) => update.mutate({ id: e.id, status: ev.target.value })}>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}

function Trips() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Trip | "new" | null>(null);
  const q = useQuery({
    queryKey: ["admin-trips"],
    queryFn: async () => {
      const { data, error } = await supabase.from("trips").select("*").order("created_at");
      if (error) throw error;
      return data;
    },
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("trips").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-trips"] }); qc.invalidateQueries({ queryKey: ["trips"] }); },
  });
  return (
    <div className="mt-4">
      <Button className="rounded-full" onClick={() => setEditing("new")}>Add new trip</Button>
      <div className="mt-4 space-y-3">
        {q.data?.map((t) => (
          <div key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-card p-4 shadow-card">
            <div className="flex min-w-0 items-center gap-4">
              {t.cover_image && <img src={t.cover_image} alt="" className="size-14 shrink-0 rounded-xl object-cover" />}
              <div className="min-w-0">
                <p className="truncate font-semibold text-secondary">{t.title}</p>
                <p className="text-xs text-muted-foreground">{t.status === "published" ? "Published" : "Draft"}{t.featured ? " · Featured" : ""} · /trips/{t.slug}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setEditing(t)}>Edit</Button>
              <Button size="sm" variant="ghost" onClick={() => { if (confirm(`Delete "${t.title}"?`)) del.mutate(t.id); }}>Delete</Button>
            </div>
          </div>
        ))}
      </div>
      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle>{editing === "new" ? "New trip" : "Edit trip"}</DialogTitle></DialogHeader>
          {editing !== null && <TripForm trip={editing === "new" ? null : editing} onDone={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function F ({ name, label, type = "text", def }: { name: string; label: string; type?: string; def?: string | number | null | undefined }) {
  return (
    <div><Label htmlFor={`t-${name}`}>{label}</Label><Input id={`t-${name}`} name={name} type={type} defaultValue={def ?? ""} className="mt-1" /></div>
  );
}
function T ({ name, label, def, hint }: { name: string; label: string; def?: string | undefined; hint?: string }) {
  return (
    <div className="sm:col-span-2"><Label htmlFor={`t-${name}`}>{label}</Label>{hint && <p className="text-xs text-muted-foreground">{hint}</p>}<Textarea id={`t-${name}`} name={name} defaultValue={def ?? ""} rows={3} className="mt-1" /></div>
  );
}

function TripForm({ trip, onDone }: { trip: Trip | null; onDone: () => void }) {
  const qc = useQueryClient();
  const [published, setPublished] = useState(trip?.status === "published");
  const [featured, setFeatured] = useState(trip?.featured ?? false);
  const itin = ((trip?.itinerary as unknown as ItineraryDay[]) ?? []).map((d) => `${d.title} | ${d.description}`).join("\n");
  const faqs = ((trip?.faqs as unknown as Faq[]) ?? []).map((f) => `${f.q} | ${f.a}`).join("\n");
  const save = useMutation({
    mutationFn: async (fd: FormData) => {
      const g = (k: string) => String(fd.get(k) ?? "").trim();
      const num = (k: string) => (g(k) === "" ? null : Number(g(k)));
      const title = g("title");
      const row = {
        title,
        slug: g("slug") || slugify(title),
        destination: g("destination"),
        departure_from: g("departure_from"),
        summary: g("summary"),
        description: g("description"),
        start_date: g("start_date") || null,
        end_date: g("end_date") || null,
        duration_days: Number(g("duration_days") || 1),
        duration_nights: Number(g("duration_nights") || 0),
        price: num("price"),
        seats_total: num("seats_total"),
        seats_left: num("seats_left"),
        min_group: num("min_group"),
        max_group: num("max_group"),
        travel_type: g("travel_type") || "Group",
        cover_image: g("cover_image"),
        accommodation: g("accommodation"),
        transportation: g("transportation"),
        highlights: lines(g("highlights")),
        inclusions: lines(g("inclusions")),
        exclusions: lines(g("exclusions")),
        itinerary: lines(g("itinerary")).map((l, i) => { const [t, ...d] = l.split("|"); return { day: i + 1, title: (t ?? "").trim(), description: d.join("|").trim() }; }),
        faqs: lines(g("faqs")).map((l) => { const [qq, ...a] = l.split("|"); return { q: (qq ?? "").trim(), a: a.join("|").trim() }; }),
        status: published ? "published" : "draft",
        featured,
        updated_at: new Date().toISOString(),
      };
      if (!row.title || !row.destination) throw new Error("Title and destination are required");
      const { error } = trip ? await supabase.from("trips").update(row).eq("id", trip.id) : await supabase.from("trips").insert(row);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-trips"] });
      qc.invalidateQueries({ queryKey: ["trips"] });
      toast.success("Trip saved");
      onDone();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not save trip"),
  });
  return (
    <form onSubmit={(e) => { e.preventDefault(); save.mutate(new FormData(e.currentTarget)); }} className="grid gap-4 sm:grid-cols-2">
      <F name="title" label="Title" def={trip?.title} />
      <F name="slug" label="Web address (leave blank to auto-fill)" def={trip?.slug} />
      <F name="destination" label="Destination" def={trip?.destination} />
      <F name="departure_from" label="Departure from" def={trip?.departure_from} />
      <F name="start_date" label="Start date" type="date" def={trip?.start_date} />
      <F name="end_date" label="End date" type="date" def={trip?.end_date} />
      <F name="duration_days" label="Days" type="number" def={trip?.duration_days ?? 1} />
      <F name="duration_nights" label="Nights" type="number" def={trip?.duration_nights ?? 0} />
      <F name="price" label="Price per person (₹, blank = to be announced)" type="number" def={trip?.price} />
      <F name="travel_type" label="Travel type" def={trip?.travel_type ?? "Group"} />
      <F name="seats_total" label="Total seats" type="number" def={trip?.seats_total} />
      <F name="seats_left" label="Seats left" type="number" def={trip?.seats_left} />
      <F name="min_group" label="Min group size" type="number" def={trip?.min_group} />
      <F name="max_group" label="Max group size" type="number" def={trip?.max_group} />
      <div className="sm:col-span-2"><F name="cover_image" label="Cover image link" def={trip?.cover_image} /></div>
      <T name="summary" label="Short summary" def={trip?.summary} />
      <T name="description" label="Overview" def={trip?.description} />
      <F name="accommodation" label="Accommodation" def={trip?.accommodation} />
      <F name="transportation" label="Transportation" def={trip?.transportation} />
      <T name="highlights" label="Highlights" hint="One per line" def={trip?.highlights.join("\n")} />
      <T name="inclusions" label="Inclusions" hint="One per line" def={trip?.inclusions.join("\n")} />
      <T name="exclusions" label="Exclusions" hint="One per line" def={trip?.exclusions.join("\n")} />
      <T name="itinerary" label="Day-wise itinerary" hint="One day per line: Title | Description" def={itin} />
      <T name="faqs" label="FAQs" hint="One per line: Question | Answer" def={faqs} />
      <label className="flex items-center gap-3 text-sm"><Switch checked={published} onCheckedChange={setPublished} />Published on website</label>
      <label className="flex items-center gap-3 text-sm"><Switch checked={featured} onCheckedChange={setFeatured} />Featured on home page</label>
      <div className="sm:col-span-2"><Button type="submit" disabled={save.isPending} className="rounded-full">{save.isPending ? "Saving…" : "Save trip"}</Button></div>
    </form>
  );
}

function Testimonials() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-testimonials"],
    queryFn: async () => {
      const { data, error } = await supabase.from("testimonials").select("*").order("created_at");
      if (error) throw error;
      return data;
    },
  });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-testimonials"] }); qc.invalidateQueries({ queryKey: ["testimonials"] }); };
  const add = useMutation({
    mutationFn: async (fd: FormData) => {
      const { error } = await supabase.from("testimonials").insert({
        customer_name: String(fd.get("customer_name") ?? ""),
        city: String(fd.get("city") ?? ""),
        review: String(fd.get("review") ?? ""),
        rating: Math.min(5, Math.max(1, Number(fd.get("rating") || 5))),
      });
      if (error) throw error;
    },
    onSuccess: refresh,
  });
  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("testimonials").delete().eq("id", id); if (error) throw error; },
    onSuccess: refresh,
  });
  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-2">
      <form onSubmit={(e) => { e.preventDefault(); add.mutate(new FormData(e.currentTarget)); e.currentTarget.reset(); }} className="space-y-3 rounded-2xl bg-card p-5 shadow-card">
        <h2 className="font-semibold text-secondary">Add testimonial</h2>
        <Input name="customer_name" placeholder="Name" required />
        <Input name="city" placeholder="City" />
        <Input name="rating" type="number" min={1} max={5} defaultValue={5} aria-label="Rating" />
        <Textarea name="review" placeholder="Review" required />
        <Button type="submit" className="rounded-full">Add</Button>
      </form>
      <div className="space-y-3">
        {q.data?.map((t) => (
          <div key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-2xl bg-card p-4 shadow-card">
            <div className="min-w-0"><p className="font-semibold text-secondary">{t.customer_name} <span className="text-sm font-normal text-muted-foreground">{t.city}</span></p><p className="text-sm">{t.review}</p></div>
            <Button size="sm" variant="ghost" onClick={() => del.mutate(t.id)}>Delete</Button>
          </div>
        ))}
      </div>
    </div>
  );
}

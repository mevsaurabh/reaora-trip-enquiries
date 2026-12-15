import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({ meta: [{ title: "My account — RIAORA Travels" }, { name: "robots", content: "noindex" }] }),
  component: AccountPage,
});

function AccountPage() {
  const session = useSession();
  const userId = session?.user.id;
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [msg, setMsg] = useState("");
  const profile = useQuery({
    queryKey: ["profile", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("full_name,phone").eq("id", userId!).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const enquiries = useQuery({
    queryKey: ["my-enquiries", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("enquiries").select("id,kind,status,created_at,destination,message,trips(title)").eq("user_id", userId!).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const save = useMutation({
    mutationFn: async (v: { full_name: string; phone: string }) => {
      const { error } = await supabase.from("profiles").update(v).eq("id", userId!);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["profile", userId] }); toast.success("Details saved"); },
    onError: () => toast.error("Could not save your details"),
  });
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const phone = String(fd.get("phone") ?? "").trim();
    if (phone && !/^[+0-9 ()-]{7,20}$/.test(phone)) return setMsg("Please enter a valid phone number.");
    setMsg("");
    save.mutate({ full_name: String(fd.get("full_name") ?? "").trim().slice(0, 120), phone });
  }
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  }
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-bold text-secondary">My account</h1>
          <p className="truncate text-sm text-muted-foreground">{session?.user.email}</p>
        </div>
        <Button variant="outline" className="rounded-full" onClick={signOut}>Log out</Button>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <section className="rounded-2xl bg-card p-6 shadow-card">
          <h2 className="font-semibold text-secondary">Your details</h2>
          {profile.isLoading ? <p className="mt-4 text-sm text-muted-foreground">Loading…</p> : (
            <form key={userId} onSubmit={onSubmit} className="mt-4 space-y-4">
              <div><Label htmlFor="ac-name">Full name</Label><Input id="ac-name" name="full_name" defaultValue={profile.data?.full_name ?? ""} className="mt-1.5" /></div>
              <div><Label htmlFor="ac-phone">Phone number</Label><Input id="ac-phone" name="phone" type="tel" defaultValue={profile.data?.phone ?? ""} className="mt-1.5" /></div>
              {msg && <p className="text-sm text-destructive">{msg}</p>}
              <Button type="submit" disabled={save.isPending} className="rounded-full">Save details</Button>
            </form>
          )}
        </section>
        <section className="rounded-2xl bg-card p-6 shadow-card">
          <h2 className="font-semibold text-secondary">My enquiries</h2>
          {enquiries.isLoading ? <p className="mt-4 text-sm text-muted-foreground">Loading…</p> : !enquiries.data?.length ? (
            <p className="mt-4 text-sm text-muted-foreground">You haven't sent any enquiries yet. Find a trip you like and tap "Enquire".</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {enquiries.data.map((e) => (
                <li key={e.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-xl border border-border p-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-secondary">{e.trips?.title ?? e.destination ?? (e.kind === "custom" ? "Custom trip" : "General enquiry")}</p>
                    <p className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
                    {e.message && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{e.message}</p>}
                  </div>
                  <span className="h-fit shrink-0 rounded-full bg-accent px-3 py-1 text-xs font-medium capitalize text-secondary">{e.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthCard } from "@/components/site/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Create account — RIAORA Travels" }, { name: "description", content: "Create your RIAORA Travels account." }] }),
  component: SignupPage,
});

function SignupPage() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const phone = String(fd.get("phone") ?? "").trim();
    if (!/^[+0-9 ()-]{7,20}$/.test(phone)) return setMsg("Please enter a valid phone number.");
    setBusy(true);
    setMsg("");
    const { data, error } = await supabase.auth.signUp({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
      options: {
        emailRedirectTo: `${window.location.origin}/account`,
        data: { full_name: String(fd.get("full_name") ?? "").trim(), phone },
      },
    });
    setBusy(false);
    if (error) return setMsg(error.message);
    if (data.session) window.location.assign("/account");
    else setDone(true);
  }
  if (done)
    return (
      <AuthCard title="Check your email" subtitle="We sent you a link to confirm your account. Open it, and you'll be signed in.">
        <Button asChild variant="outline" className="rounded-full"><Link to="/login">Back to log in</Link></Button>
      </AuthCard>
    );
  return (
    <AuthCard title="Create your account" subtitle="Keep track of your trip enquiries in one place.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div><Label htmlFor="su-name">Full name</Label><Input id="su-name" name="full_name" autoComplete="name" required maxLength={120} className="mt-1.5" /></div>
        <div><Label htmlFor="su-phone">Phone number</Label><Input id="su-phone" name="phone" type="tel" autoComplete="tel" required className="mt-1.5" /></div>
        <div><Label htmlFor="su-email">Email</Label><Input id="su-email" name="email" type="email" autoComplete="email" required className="mt-1.5" /></div>
        <div><Label htmlFor="su-password">Password</Label><Input id="su-password" name="password" type="password" autoComplete="new-password" minLength={8} required className="mt-1.5" /><p className="mt-1 text-xs text-muted-foreground">At least 8 characters.</p></div>
        {msg && <p className="text-sm text-destructive">{msg}</p>}
        <Button type="submit" disabled={busy} className="w-full rounded-full">{busy ? "Creating…" : "Create account"}</Button>
      </form>
      <p className="mt-4 text-sm text-muted-foreground">Already have an account? <Link to="/login" className="text-primary hover:underline">Log in</Link></p>
    </AuthCard>
  );
}

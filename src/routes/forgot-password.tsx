import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthCard } from "@/components/site/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot password — RIAORA Travels" }, { name: "robots", content: "noindex" }] }),
  component: ForgotPage,
});

function ForgotPage() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [msg, setMsg] = useState("");
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"));
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    setBusy(false);
    if (error) setMsg(error.message);
    else setSent(true);
  }
  if (sent) return <AuthCard title="Check your email" subtitle="If that email has an account, we've sent a link to set a new password."><Link to="/login" className="text-sm text-primary hover:underline">Back to log in</Link></AuthCard>;
  return (
    <AuthCard title="Forgot your password?" subtitle="Enter your email and we'll send you a reset link.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div><Label htmlFor="fp-email">Email</Label><Input id="fp-email" name="email" type="email" autoComplete="email" required className="mt-1.5" /></div>
        {msg && <p className="text-sm text-destructive">{msg}</p>}
        <Button type="submit" disabled={busy} className="w-full rounded-full">Send reset link</Button>
      </form>
    </AuthCard>
  );
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { AuthCard } from "@/components/site/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set a new password — RIAORA Travels" }, { name: "robots", content: "noindex" }] }),
  component: ResetPage,
});

function ResetPage() {
  const session = useSession();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password"));
    if (password !== String(fd.get("confirm"))) return setMsg("The passwords don't match.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setMsg(error.message);
    toast.success("Password updated");
    navigate({ to: "/account", replace: true });
  }
  if (session === undefined) return <AuthCard title="Set a new password"><p className="text-sm text-muted-foreground">Loading…</p></AuthCard>;
  if (!session) return <AuthCard title="Link expired" subtitle="This reset link is no longer valid. Please request a new one from the log in page." />;
  return (
    <AuthCard title="Set a new password">
      <form onSubmit={onSubmit} className="space-y-4">
        <div><Label htmlFor="rp-password">New password</Label><Input id="rp-password" name="password" type="password" autoComplete="new-password" minLength={8} required className="mt-1.5" /></div>
        <div><Label htmlFor="rp-confirm">Confirm new password</Label><Input id="rp-confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required className="mt-1.5" /></div>
        {msg && <p className="text-sm text-destructive">{msg}</p>}
        <Button type="submit" disabled={busy} className="w-full rounded-full">Save password</Button>
      </form>
    </AuthCard>
  );
}

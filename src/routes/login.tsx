import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthCard } from "@/components/site/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Log in — RIAORA Travels" }, { name: "description", content: "Log in to your RIAORA Travels account." }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setMsg("");
    const { error } = await supabase.auth.signInWithPassword({ email: String(fd.get("email")), password: String(fd.get("password")) });
    setBusy(false);
    if (error) return setMsg(error.message === "Invalid login credentials" ? "Wrong email or password." : error.message);
    navigate({ to: "/account", replace: true });
  }
  return (
    <AuthCard title="Welcome back" subtitle="Log in to see your trip enquiries.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div><Label htmlFor="login-email">Email</Label><Input id="login-email" name="email" type="email" autoComplete="email" required className="mt-1.5" /></div>
        <div><Label htmlFor="login-password">Password</Label><Input id="login-password" name="password" type="password" autoComplete="current-password" required className="mt-1.5" /></div>
        {msg && <p className="text-sm text-destructive">{msg}</p>}
        <Button type="submit" disabled={busy} className="w-full rounded-full">{busy ? "Logging in…" : "Log in"}</Button>
      </form>
      <div className="mt-4 flex justify-between text-sm">
        <Link to="/forgot-password" className="text-primary hover:underline">Forgot password?</Link>
        <Link to="/signup" className="text-primary hover:underline">Create an account</Link>
      </div>
    </AuthCard>
  );
}

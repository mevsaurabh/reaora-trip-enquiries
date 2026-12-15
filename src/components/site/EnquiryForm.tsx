import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { enquirySchema, type EnquiryInput } from "@/lib/enquiry";
import { submitEnquiry } from "@/lib/trips.functions";
import { whatsappLink } from "@/lib/site";

type Props = {
  kind: EnquiryInput["kind"];
  tripId?: string;
  tripTitle?: string;
  showTravelFields?: boolean;
  defaultMessage?: string;
  submitLabel?: string;
};

export function EnquiryForm({ kind, tripId, tripTitle, showTravelFields = false, defaultMessage, submitLabel = "Send enquiry" }: Props) {
  const submit = useServerFn(submitEnquiry);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mutation = useMutation({ mutationFn: (data: EnquiryInput) => submit({ data }) });
  const session = useSession();
  const userId = session?.user.id;
  const profile = useQuery({
    queryKey: ["profile", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("full_name,phone").eq("id", userId!).maybeSingle();
      return data;
    },
  });
  const prefillKey = profile.data ? "p" : "e";

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const raw = Object.fromEntries(fd.entries());
    const parsed = enquirySchema.safeParse({ ...raw, kind, ...(tripId ? { trip_id: tripId } : {}) });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const k = String(issue.path[0] ?? "form");
        errs[k] ??= issue.message;
      }
      setErrors(errs);
      return;
    }
    setErrors({});
    mutation.mutate(parsed.data);
  }

  if (mutation.data?.ok) {
    return (
      <div className="rounded-2xl bg-accent p-6 text-center">
        <CheckCircle2 className="mx-auto size-10 text-primary" />
        <h3 className="mt-3 text-lg font-semibold text-secondary">Thank you! Your enquiry is in.</h3>
        <p className="mt-1 text-sm text-muted-foreground">The RIAORA team will contact you shortly.</p>
        <Button asChild variant="outline" className="mt-4 rounded-full">
          <a href={whatsappLink(tripTitle ? `Hi! I just enquired about ${tripTitle}.` : "Hi RIAORA! I just sent an enquiry.")} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
        </Button>
      </div>
    );
  }

  const field = (name: string) => errors[name] && <p className="mt-1 text-xs text-destructive">{errors[name]}</p>;

  return (
    <form key={prefillKey} onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${kind}-website`}>Website</label>
        <input id={`${kind}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <Label htmlFor={`${kind}-name`}>Full name</Label>
        <Input id={`${kind}-name`} name="name" autoComplete="name" defaultValue={profile.data?.full_name ?? ""} className="mt-1.5 bg-background" />
        {field("name")}
      </div>
      <div>
        <Label htmlFor={`${kind}-phone`}>Phone number</Label>
        <Input id={`${kind}-phone`} name="phone" type="tel" autoComplete="tel" defaultValue={profile.data?.phone ?? ""} className="mt-1.5 bg-background" />
        {field("phone")}
      </div>
      <div>
        <Label htmlFor={`${kind}-email`}>Email</Label>
        <Input id={`${kind}-email`} name="email" type="email" autoComplete="email" defaultValue={session?.user.email ?? ""} className="mt-1.5 bg-background" />
        {field("email")}
      </div>
      <div>
        <Label htmlFor={`${kind}-travellers`}>Number of travellers</Label>
        <Input id={`${kind}-travellers`} name="travellers" type="number" min={1} defaultValue={1} className="mt-1.5 bg-background" />
        {field("travellers")}
      </div>
      {showTravelFields && (
        <>
          <div>
            <Label htmlFor={`${kind}-destination`}>Preferred destination</Label>
            <Input id={`${kind}-destination`} name="destination" className="mt-1.5 bg-background" />
          </div>
          <div>
            <Label htmlFor={`${kind}-dates`}>Travel dates</Label>
            <Input id={`${kind}-dates`} name="travel_dates" placeholder="e.g. 2nd week of January" className="mt-1.5 bg-background" />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor={`${kind}-budget`}>Budget per person</Label>
            <Input id={`${kind}-budget`} name="budget" placeholder="e.g. ₹10,000" className="mt-1.5 bg-background" />
          </div>
        </>
      )}
      <div className="sm:col-span-2">
        <Label htmlFor={`${kind}-message`}>Additional requirements</Label>
        <Textarea id={`${kind}-message`} name="message" rows={4} defaultValue={defaultMessage} className="mt-1.5 bg-background" />
      </div>
      {mutation.data?.ok === false || mutation.isError ? (
        <p className="text-sm text-destructive sm:col-span-2">Something went wrong. Please try again or message us on WhatsApp.</p>
      ) : null}
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={mutation.isPending} className="w-full rounded-full sm:w-auto">
          {mutation.isPending ? "Sending…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SectionReveal } from "@/components/section-reveal";
import { useCmsSettings } from "@/lib/use-cms-settings";
import { grades, programs } from "@/lib/site-data";

const titleCase = (s: string) => s.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
const empty = { name: "", phone: "", email: "", program: "", subject: "", message: "" };

export function ContactForm() {
  const settings = useCmsSettings().contact ?? {};
  const whatsappNumber = settings.whatsappNumber || "923004140855";
  const phone = settings.phone || "0300 4140855";
  const phoneHref = settings.phoneHref || "+923004140855";
  const email = settings.email || "uniquedmchapter@gmail.com";
  const [form, setForm] = useState(empty);
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError("");
    const msg = [
      "*New Contact Message — Unique EdTech, DM Chapter G, Magnolia*",
      "",
      `*Name:* ${form.name}`,
      `*Phone:* ${form.phone}`,
      `*Email:* ${form.email || "—"}`,
      `*Academic / Program:* ${form.program || "—"}`,
      `*Subject:* ${form.subject || "—"}`,
      "",
      `*Message:* ${form.message}`,
    ].join("\n");
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
    try {
      const response = await fetch("/api/cms/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ formType: "contact", payload: form }),
      });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        throw new Error(result.error || "Your message could not be submitted.");
      }
      setSent(url);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Your message could not be submitted. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[1fr_1.4fr]">
        <SectionReveal>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-brand-red">Get in touch</p>
          <h2 className="mt-4 text-4xl font-extrabold md:text-5xl">We'd love to hear from you.</h2>
          <p className="mt-4 text-muted-foreground">Submit your message to the school. You can also open WhatsApp with the same details afterward.</p>
          <div className="mt-8 space-y-4">
            <a href={`tel:${phoneHref}`} className="flex items-center gap-3 font-semibold"><Phone className="text-brand-red" /> {phone}</a>
            <a href={`mailto:${email}`} className="flex items-center gap-3 font-semibold"><Mail className="text-brand-red" /> {email}</a>
          </div>
        </SectionReveal>
        {sent ? (
          <div className="rounded-2xl border border-border/80 bg-background/80 p-8 text-center shadow-sm backdrop-blur-md">
            <CheckCircle2 className="mx-auto size-14 text-brand-red" />
            <h3 className="mt-5 text-3xl font-extrabold">Message ready to send.</h3>
            <p className="mt-3 text-muted-foreground">Your message was received. You can also contact the school through WhatsApp below.</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild variant="premium" size="xl"><a href={sent} target="_blank" rel="noreferrer"><MessageCircle /> Open WhatsApp</a></Button>
              <Button variant="premiumOutline" size="xl" onClick={() => { setForm(empty); setSent(null); }}>Send another message</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-5 rounded-2xl border border-border/80 bg-background/80 p-6 shadow-sm backdrop-blur-md sm:grid-cols-2 md:p-8">
            <F id="c-name" label="Full name" required value={form.name} onChange={set("name")} />
            <F id="c-phone" label="Phone number" type="tel" required value={form.phone} onChange={set("phone")} />
            <F id="c-email" label="Email (optional)" type="email" value={form.email} onChange={set("email")} />
            <div>
              <Label htmlFor="c-program" className="mb-2 block">Academics / Program (optional)</Label>
              <select
                id="c-program"
                value={form.program}
                onChange={set("program")}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="">Select class or program</option>
                <optgroup label="Academics">
                  {grades.map((g) => (
                    <option key={g} value={titleCase(g)}>{titleCase(g)}</option>
                  ))}
                </optgroup>
                <optgroup label="Technology programs">
                  {programs.map((p) => (
                    <option key={p} value={titleCase(p)}>{titleCase(p)}</option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div className="sm:col-span-2">
              <F id="c-subject" label="Subject" value={form.subject} onChange={set("subject")} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="c-message" className="mb-2 block">Message <span className="text-brand-red">*</span></Label>
              <Textarea id="c-message" rows={5} required value={form.message} onChange={set("message")} placeholder="How can we help you?" />
            </div>
            {error && <p role="alert" className="sm:col-span-2 text-sm font-semibold text-red-700">{error}</p>}
            <Button type="submit" disabled={sending} variant="premium" size="xl" className="sm:col-span-2 sm:w-auto sm:justify-self-start">{sending ? "Sending..." : "Send message"} <ArrowRight /></Button>
          </form>
        )}
      </div>
    </section>
  );
}

function F({ id, label, value, onChange, type = "text", required }: { id: string; label: string; value: string; onChange: (e: { target: { value: string } }) => void; type?: string; required?: boolean }) {
  return (
    <div>
      <Label htmlFor={id} className="mb-2 block">{label}{required && <span className="text-brand-red"> *</span>}</Label>
      <Input id={id} type={type} required={required} value={value} onChange={onChange} />
    </div>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { z } from "zod";
import { Phone, CheckCircle2, Send } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Checkbox } from "./ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { toast } from "sonner";
import { SITE } from "@/lib/site";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100),
  phone: z.string().trim().min(7, "Please enter a valid phone number").max(30),
  email: z.string().trim().email("Please enter a valid email").max(255),
  service: z.enum(["Chartered accountant", "Accountant", "Tax consultant"], {
    errorMap: () => ({ message: "Please select a service" }),
  }),
  contactMethod: z.string().optional(),
  message: z.string().max(1000).optional(),
  consent: z.literal(true, {
    errorMap: () => ({ message: "Please confirm consent to proceed" }),
  }),
  // Honeypot
  website: z.string().max(0).optional(),
});

type FormState = {
  name: string;
  phone: string;
  email: string;
  service: string;
  contactMethod: string;
  message: string;
  consent: boolean;
  website: string;
};

const initial: FormState = {
  name: "",
  phone: "",
  email: "",
  service: "",
  contactMethod: "",
  message: "",
  consent: false,
  website: "",
};

interface Props {
  variant?: "card" | "plain";
  heading?: string;
}

export const ConsultationForm = ({ variant = "card", heading = "Request a Free Consultation" }: Props) => {
  const [data, setData] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setErrors({});

  const result = schema.safeParse(data);
  if (!result.success) {
    const fieldErrors: Record<string, string> = {};
    result.error.errors.forEach((err) => {
      if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
    });
    setErrors(fieldErrors);
    toast.error("Please correct the highlighted fields.");
    return;
  }

  setLoading(true);

  try {
    const response = await fetch("http://localhost:5000/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        message: data.message,
        phone: data.phone,
        service: data.service,
      }),
    });

    const result = await response.json();

    if (!response.ok) throw new Error(result.error);

    setSubmitted(true);
    toast.success("Enquiry received — we will be in touch shortly.");
  } catch (error) {
    console.error(error);
    toast.error("Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
};
  const wrapperClass =
    variant === "card"
      ? "bg-card rounded-2xl shadow-elevated border border-border/60 p-6 sm:p-8"
      : "";

  if (submitted) {
    return (
      <div className={wrapperClass}>
        <div className="text-center py-6">
          <div className="mx-auto w-14 h-14 rounded-full bg-accent/15 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-8 h-8 text-accent" />
          </div>
          <h3 className="font-heading font-extrabold text-2xl text-primary mb-2">
            Thank you!
          </h3>
          <p className="text-muted-foreground mb-6">
            Your enquiry has been received. A member of our team will contact you shortly to arrange your free consultation.
          </p>
          <Button asChild variant="accent" size="lg" className="w-full">
            <a
              href={SITE.phoneHref}
              onClick={() => {
                try { (window as any).dataLayer?.push?.({ event: "phone_click", source: "post_form" }); } catch {}
              }}
            >
              <Phone className="w-4 h-4" /> Call {SITE.phone}
            </a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={wrapperClass} id="consultation">
      <div className="mb-5">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent mb-2">
          <span className="w-6 h-px bg-accent" /> {SITE.offer}
        </div>
        <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-primary leading-tight">
          {heading}
        </h2>
        <p className="text-sm text-muted-foreground mt-2">
          Tell us a little about your needs and we'll get back to you promptly.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Honeypot */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={data.website}
          onChange={(e) => update("website", e.target.value)}
          className="hidden"
          aria-hidden="true"
        />

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="name">Full name <span className="text-destructive">*</span></Label>
            <Input
              id="name"
              required
              value={data.name}
              onChange={(e) => update("name", e.target.value)}
              aria-invalid={!!errors.name}
              className="mt-1.5"
            />
            {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
          </div>
          <div>
            <Label htmlFor="phone">Phone <span className="text-destructive">*</span></Label>
            <Input
              id="phone"
              type="tel"
              required
              value={data.phone}
              onChange={(e) => update("phone", e.target.value)}
              aria-invalid={!!errors.phone}
              className="mt-1.5"
            />
            {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone}</p>}
          </div>
        </div>

        <div>
          <Label htmlFor="email">Email <span className="text-destructive">*</span></Label>
          <Input
            id="email"
            type="email"
            required
            value={data.email}
            onChange={(e) => update("email", e.target.value)}
            aria-invalid={!!errors.email}
            className="mt-1.5"
          />
          {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="service">Service interested <span className="text-destructive">*</span></Label>
            <Select value={data.service} onValueChange={(v) => update("service", v)}>
              <SelectTrigger id="service" className="mt-1.5" aria-invalid={!!errors.service}>
                <SelectValue placeholder="Select a service" />
              </SelectTrigger>
              <SelectContent>
                {SITE.services.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.service && <p className="text-xs text-destructive mt-1">{errors.service}</p>}
          </div>
          <div>
            <Label htmlFor="contactMethod">Preferred contact (optional)</Label>
            <Select value={data.contactMethod} onValueChange={(v) => update("contactMethod", v)}>
              <SelectTrigger id="contactMethod" className="mt-1.5">
                <SelectValue placeholder="Phone or Email" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Phone">Phone</SelectItem>
                <SelectItem value="Email">Email</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="message">Brief description (optional)</Label>
          <Textarea
            id="message"
            rows={3}
            value={data.message}
            onChange={(e) => update("message", e.target.value)}
            className="mt-1.5 resize-none"
            placeholder="Tell us a little about your enquiry…"
          />
        </div>

        <div className="flex items-start gap-3 pt-1">
          <Checkbox
            id="consent"
            checked={data.consent}
            onCheckedChange={(v) => update("consent", v === true)}
            aria-invalid={!!errors.consent}
            className="mt-0.5"
          />
          <Label htmlFor="consent" className="text-xs text-muted-foreground leading-relaxed font-normal cursor-pointer">
            I consent to City Accountants contacting me about my enquiry and to the{" "}
            <Link to="/privacy" className="text-primary underline hover:text-accent">privacy policy</Link>.
          </Label>
        </div>
        {errors.consent && <p className="text-xs text-destructive -mt-2">{errors.consent}</p>}

        <Button type="submit" variant="accent" size="lg" className="w-full" disabled={loading}>
          {loading ? "Sending…" : (<><Send className="w-4 h-4" /> Send enquiry</>)}
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          Or call us directly:{" "}
          <a href={SITE.phoneHref} className="font-semibold text-primary hover:text-accent">
            {SITE.phone}
          </a>
        </p>
      </form>
    </div>
  );
};

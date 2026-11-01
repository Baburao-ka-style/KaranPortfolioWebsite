"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { z } from "zod";
import { profile } from "@/content/profile";
import type { ContactField, ContactState } from "@/lib/contact-options";
import { contactSchema } from "@/lib/contact-schema";
import { rateLimit } from "@/lib/rate-limit";

const FIELDS = ["name", "email", "business", "service", "budget", "timeline", "message", "source", "fax"] as const;

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const raw = Object.fromEntries(FIELDS.map((f) => [f, String(formData.get(f) ?? "")]));
  const values = { ...raw, fax: "" };

  // Filled honeypot: pretend it worked so bots learn nothing
  if (raw.fax) return { status: "sent", name: raw.name };

  const parsed = contactSchema.safeParse({
    ...raw,
    business: raw.business || undefined,
    source: raw.source || undefined,
  });
  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    const errors: Partial<Record<ContactField, string>> = {};
    for (const [key, messages] of Object.entries(fieldErrors)) {
      if (messages?.[0]) errors[key as ContactField] = messages[0];
    }
    return { status: "invalid", errors, values };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (!rateLimit(ip)) return { status: "error", values };

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set; enquiry not sent");
    return { status: "error", values };
  }

  const data = parsed.data;
  const resend = new Resend(apiKey);
  // Until a domain is verified in Resend, only its onboarding sender can deliver (to the account owner)
  const from = process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>";

  const { error } = await resend.emails.send({
    from,
    to: profile.email,
    replyTo: data.email,
    subject: `New enquiry from ${data.name}${data.business ? ` (${data.business})` : ""}`,
    text: [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Business: ${data.business ?? "-"}`,
      `Needs: ${data.service}`,
      `Budget: ${data.budget}`,
      `Timeline: ${data.timeline}`,
      `Heard about me: ${data.source ?? "-"}`,
      "",
      data.message,
    ].join("\n"),
  });
  if (error) {
    console.error("Resend failed", error);
    return { status: "error", values };
  }

  // The visitor's confirmation needs a verified sending domain, so it only goes out once CONTACT_FROM is set
  // The enquiry already reached Karan, so a failed confirmation is logged rather than shown
  if (process.env.CONTACT_FROM) {
    const confirmation = await resend.emails.send({
      from,
      to: data.email,
      subject: "Thanks, your message reached Karan",
      text: [
        `Hi ${data.name},`,
        "",
        "Thanks for getting in touch. I reply within 24 hours on weekdays, usually sooner.",
        profile.bookingUrl ? `If you'd like to talk sooner, book a free 20-minute call: ${profile.bookingUrl}` : "",
        "",
        "Karan",
      ].join("\n"),
    });
    if (confirmation.error) console.error("Confirmation email failed", confirmation.error);
  }

  return { status: "sent", name: data.name };
}

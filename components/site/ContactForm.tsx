"use client";

import { useActionState } from "react";
import { sendContact } from "@/app/actions/contact";
import { profile } from "@/content/profile";
import { budgetOptions, serviceOptions, timelineOptions, type ContactState } from "@/lib/contact-options";

const initial: ContactState = { status: "idle" };

const field =
  "mt-2 block min-h-12 w-full rounded-md border border-line-strong bg-sunken px-4 py-3 text-base text-ink placeholder:text-faint focus:border-phosphor focus:outline-none";
const label = "font-mono text-xs tracking-[0.14em] text-muted uppercase";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, initial);

  if (state.status === "sent") {
    return (
      <div role="status" className="hud-corners border border-line-strong bg-raised p-8">
        <p className="font-mono text-xs tracking-[0.18em] text-phosphor uppercase">Message received</p>
        <p className="mt-3 text-2xl font-semibold">Thanks, {state.name}. Your message is in.</p>
        <p className="mt-3 text-muted">
          I&apos;ll reply within 24 hours on weekdays.
          {profile.bookingUrl && (
            <>
              {" "}
              Want to skip the wait?{" "}
              <a href={profile.bookingUrl} target="_blank" rel="noopener noreferrer" className="text-phosphor underline">
                Book a call
              </a>
              .
            </>
          )}
        </p>
      </div>
    );
  }

  const errors = state.status === "invalid" ? state.errors : {};
  // React resets the form after each submit, so the visitor's input comes back as defaults
  const values = state.status === "invalid" || state.status === "error" ? state.values : {};
  const err = (name: keyof typeof errors) =>
    errors[name] ? (
      <p id={`${name}-error`} className="mt-1.5 text-sm text-danger">
        {errors[name]}
      </p>
    ) : null;
  const a11y = (name: keyof typeof errors) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form action={action} noValidate className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>
            Name *
          </label>
          <input id="name" name="name" required autoComplete="name" placeholder="Your name" defaultValue={values.name} className={field} {...a11y("name")} />
          {err("name")}
        </div>
        <div>
          <label htmlFor="email" className={label}>
            Email *
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@business.com" defaultValue={values.email} className={field} {...a11y("email")} />
          {err("email")}
        </div>
      </div>
      <div>
        <label htmlFor="business" className={label}>
          Business name & website
        </label>
        <input id="business" name="business" autoComplete="organization" placeholder="Business name, or your current website if you have one" defaultValue={values.business} className={field} />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="service" className={label}>
            What do you need? *
          </label>
          <select id="service" name="service" required defaultValue={values.service || ""} className={field} {...a11y("service")}>
            <option value="" disabled>
              Choose one
            </option>
            {serviceOptions.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          {err("service")}
        </div>
        <div>
          <label htmlFor="budget" className={label}>
            Budget (USD) *
          </label>
          <select id="budget" name="budget" required defaultValue={values.budget || ""} className={field} {...a11y("budget")}>
            <option value="" disabled>
              Choose one
            </option>
            {budgetOptions.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          {err("budget")}
        </div>
        <div>
          <label htmlFor="timeline" className={label}>
            Timeline *
          </label>
          <select id="timeline" name="timeline" required defaultValue={values.timeline || ""} className={field} {...a11y("timeline")}>
            <option value="" disabled>
              Choose one
            </option>
            {timelineOptions.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          {err("timeline")}
        </div>
      </div>
      <div>
        <label htmlFor="message" className={label}>
          Message *
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder="What does your business do, and what should the website help you achieve?"
          defaultValue={values.message}
          className={field}
          {...a11y("message")}
        />
        {err("message")}
      </div>
      <div>
        <label htmlFor="source" className={label}>
          How did you hear about me?
        </label>
        <input id="source" name="source" defaultValue={values.source} className={field} />
      </div>
      {/* honeypot: hidden from people, any value means a bot */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="fax">Fax</label>
        <input id="fax" name="fax" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === "error" && (
        <div role="alert" className="rounded-md border border-danger/60 p-4">
          <p className="font-medium">Something went wrong and your message didn&apos;t send.</p>
          <p className="text-muted">
            Please email me at{" "}
            <a href={`mailto:${profile.email}`} className="text-phosphor underline">
              {profile.email}
            </a>{" "}
            and I&apos;ll reply just as fast.
          </p>
        </div>
      )}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center rounded-full bg-phosphor px-8 font-medium text-bg transition-[filter] hover:brightness-110 disabled:opacity-60"
        >
          {pending ? "Sending..." : "Send message"}
        </button>
        <p className="mt-3 text-sm text-faint">I&apos;ll only use your details to reply to your enquiry. No mailing lists, no sharing.</p>
      </div>
    </form>
  );
}

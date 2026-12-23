"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ContactForm() {
  const [status, setStatus] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const subject = form.subject.value.trim() || "General enquiry";
    const message = form.message.value.trim();

    if (!name || !email || !message) {
      setStatus({
        type: "error",
        message: "Please fill in your name, email and message.",
      });
      return;
    }

    if (!EMAIL_PATTERN.test(email)) {
      setStatus({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    const mailSubject = encodeURIComponent(
      `BechaKena.com — ${subject} (from ${name})`,
    );
    const mailBody = encodeURIComponent(`${message}\n\n— ${name}\n${email}`);

    window.location.href = `mailto:hello@bechakena.com?subject=${mailSubject}&body=${mailBody}`;

    setStatus({
      type: "success",
      message:
        "Your email app should open with your message ready to send. If it doesn't, write to us at hello@bechakena.com.",
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/70"
          >
            Your name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Full name"
            className="field"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/70"
          >
            Email address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="field"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/70"
        >
          Subject
        </label>
        <select id="contact-subject" name="subject" className="field">
          <option value="General enquiry">General enquiry</option>
          <option value="Buying on BechaKena.com">Buying on BechaKena.com</option>
          <option value="Selling on BechaKena.com">Selling on BechaKena.com</option>
          <option value="Order or payment issue">Order or payment issue</option>
          <option value="Report a listing">Report a listing</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/70"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          placeholder="Tell us how we can help…"
          className="field h-auto resize-y py-3"
        />
      </div>

      {status && (
        <p
          role={status.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`flex items-start gap-2 rounded-2xl px-4 py-3 text-sm font-medium leading-6 ${
            status.type === "success"
              ? "border border-brand-200 bg-brand-50 text-brand-800"
              : "border border-red-200 bg-danger-soft text-danger"
          }`}
        >
          {status.type === "success" && (
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0"
            />
          )}
          {status.message}
        </p>
      )}

      <button type="submit" className="btn btn-primary h-12 w-full px-6">
        Send message
        <Send aria-hidden="true" className="h-4 w-4" />
      </button>

      <p className="text-center text-xs leading-5 text-muted">
        Prefer email? Write to{" "}
        <a
          href="mailto:hello@bechakena.com"
          className="font-bold text-brand-700 underline-offset-4 hover:underline"
        >
          hello@bechakena.com
        </a>
      </p>
    </form>
  );
}

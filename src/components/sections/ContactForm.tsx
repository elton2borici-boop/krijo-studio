"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { packages, formatPrice, OTHER_OPTION } from "@/content/packages";
import { Button } from "@/components/ui/Button";
import { IconSwap } from "@/components/ui/IconSwap";
import { EASE_OUT, prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const interestOptions = [
  ...packages.map((p) => ({
    id: p.id,
    label: `${p.name} · ${formatPrice(p)}`,
    starred: p.starred,
  })),
  { ...OTHER_OPTION, starred: false },
];

type Status = "idle" | "sending" | "confirmed" | "done";

/** How long the button holds its tick before the confirmation takes over. */
const CONFIRM_MS = 750;

const buttonLabels: Record<Exclude<Status, "done">, string> = {
  idle: "Dërgo mesazhin",
  sending: "Duke dërguar…",
  confirmed: "U dërgua",
};

/**
 * The enquiry form. Once sent, its own button ticks, pauses, and then grows
 * until it fills the card as the confirmation.
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [sender, setSender] = useState({ name: "", email: "" });
  const formRef = useRef<HTMLFormElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // A plan link starts a fresh enquiry after success but preserves a draft.
  const prepareEnquiry = useEffectEvent(() => {
    if (status === "confirmed" || status === "done") {
      formRef.current?.reset();
      setStatus("idle");
    }
  });

  // Links elsewhere on the page that carry `data-interest` (the plan buttons)
  // pick the matching option here, so it isn't chosen twice. The option pulses
  // once it has scrolled into view.
  useEffect(() => {
    let arrival: IntersectionObserver | undefined;
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest<HTMLElement>("[data-interest]");
      const option = link && formRef.current?.querySelector<HTMLInputElement>(
        `input[name="package"][value="${link.dataset.interest}"]`
      );
      const label = option?.closest("label");
      if (!option || !label) return;
      prepareEnquiry();
      option.checked = true;
      arrival?.disconnect();
      arrival = new IntersectionObserver(
        ([entry], observer) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          label.classList.add("pulse-confirm");
          label.addEventListener(
            "animationend",
            () => label.classList.remove("pulse-confirm"),
            { once: true }
          );
        },
        { threshold: 1 }
      );
      arrival.observe(label);
    }
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      arrival?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (status !== "confirmed") return;
    const timer = setTimeout(() => setStatus("done"), CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [status]);

  // The confirmation opens from the button's own box. Focus moves to it so
  // keyboard and screen-reader users land there too.
  useLayoutEffect(() => {
    const done = doneRef.current;
    const submit = submitRef.current;
    if (status !== "done" || !done || !submit) return;
    done.focus({ preventScroll: true });
    if (prefersReducedMotion()) {
      done.animate([{ opacity: 0 }, { opacity: 1 }], 240);
      return;
    }
    const to = done.getBoundingClientRect();
    const from = submit.getBoundingClientRect();
    done.animate(
      [
        {
          clipPath: `inset(${from.top - to.top}px ${to.right - from.right}px ${to.bottom - from.bottom}px ${from.left - to.left}px round 10px)`,
        },
        { clipPath: "inset(0px 0px 0px 0px round 16px)" },
      ],
      { duration: 380, easing: EASE_OUT }
    );
  }, [status]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status !== "idle") return;
    const formData = new FormData(e.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Diçka shkoi keq. Provo përsëri.");
        setStatus("idle");
        return;
      }
    } catch {
      setError("Nuk u lidh me serverin.");
      setStatus("idle");
      return;
    }
    setSender({
      name: String(payload.name).trim().split(/\s+/)[0],
      email: String(payload.email).trim(),
    });
    setStatus("confirmed");
  }

  function startOver() {
    formRef.current?.reset();
    // Flushed, because the form can't take focus while it is still inert.
    flushSync(() => setStatus("idle"));
    document.getElementById("kontakt-name")?.focus();
  }

  const shownStatus = status === "done" ? "confirmed" : status;

  return (
    <div className="card relative overflow-hidden shadow-raised">
      <form
        ref={formRef}
        onSubmit={onSubmit}
        inert={status === "done"}
        className="p-6 sm:p-8"
      >
        {/* Honeypot: hidden from people and assistive tech, filled by bots. */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden
        />

        <div className="flex flex-col gap-5">
          <Field label="Emri" name="name" minLength={2} maxLength={120} autoComplete="name" placeholder="Arben Hoxha" required />
          <Field label="Email" name="email" type="email" maxLength={254} autoComplete="email" placeholder="emri@biznesi.al" required />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Telefon" name="phone" type="tel" maxLength={40} autoComplete="tel" placeholder="+355 69 ..." />
            <Field label="Biznesi" name="business" maxLength={120} autoComplete="organization" placeholder="Aroma Café" />
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-fg">
              Më intereson
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {interestOptions.map((p) => (
                <label
                  key={p.id}
                  className="group flex cursor-pointer items-center gap-3 rounded-control border border-hairline-strong bg-surface px-4 py-3 text-sm text-fg-muted transition-colors hover:border-fg-muted has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:checked]:text-fg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
                >
                  <input
                    type="radio"
                    name="package"
                    value={p.id}
                    defaultChecked={p.starred}
                    className="sr-only"
                  />
                  {/* Drawn radio mark, so the selected state doesn't rely on
                      colour alone. */}
                  <span
                    aria-hidden
                    className="grid size-[18px] shrink-0 place-items-center rounded-full border border-hairline-strong transition-colors group-has-[:checked]:border-accent"
                  >
                    <span className="size-2 scale-0 rounded-full bg-accent transition-transform group-has-[:checked]:scale-100" />
                  </span>
                  {p.label}
                </label>
              ))}
            </div>
          </fieldset>

          <Field
            label="Trego pak për projektin"
            name="message"
            minLength={10}
            maxLength={4000}
            textarea
            placeholder="Kam një restorant në Tiranë dhe dua një faqe me menu, rezervime online..."
            required
          />
        </div>

        <div className="mt-8 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xs text-xs leading-relaxed text-fg-muted">
            Duke dërguar këtë formular, pranon përpunimin e të dhënave për
            qëllim kontakti. Lexo{" "}
            <Link href="/privatesia" className="text-fg underline underline-offset-4 hover:text-accent">
              politikën e privatësisë
            </Link>
            .
          </p>
          <Button
            ref={submitRef}
            type="submit"
            aria-describedby={error ? "kontakt-error" : undefined}
            aria-disabled={status !== "idle"}
            className={cn("shrink-0", status === "confirmed" && "pulse-confirm")}
          >
            {/* Labels share one cell, so the button never changes width. */}
            <span className="grid">
              {Object.entries(buttonLabels).map(([key, label]) => (
                <span
                  key={key}
                  aria-hidden={key !== shownStatus}
                  className={cn(
                    "[grid-area:1/1] transition-opacity duration-150",
                    key !== shownStatus && "opacity-0"
                  )}
                >
                  {label}
                </span>
              ))}
            </span>
            <IconSwap
              icons={["arrow", "spinner", "check"]}
              active={
                status === "idle"
                  ? "arrow"
                  : status === "sending"
                    ? "spinner"
                    : "check"
              }
            />
          </Button>
        </div>

        {/* Always mounted so screen readers announce the message when it appears. */}
        <p
          id="kontakt-error"
          role="alert"
          className="mt-4 text-sm font-medium text-danger empty:hidden"
        >
          {error}
        </p>
      </form>

      {status === "done" && (
        <div
          ref={doneRef}
          tabIndex={-1}
          role="status"
          className="absolute inset-0 flex flex-col items-start justify-end bg-accent-fill p-6 text-on-accent outline-none sm:p-10"
        >
          <svg
            viewBox="0 0 16 16"
            aria-hidden
            className="size-16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m3 8.5 3.2 3.2L13 4.8" pathLength={1} className="draw-check" />
          </svg>
          <h3 className="mt-6 max-w-full font-display text-4xl font-extrabold leading-tight tracking-tight break-words sm:text-5xl">
            Faleminderit, {sender.name}!
          </h3>
          <p className="mt-4 max-w-md text-lg leading-relaxed break-words">
            Mesazhi yt mbërriti te ne. Do të të përgjigjemi brenda 24 orësh në{" "}
            <span className="font-semibold">{sender.email}</span>.
          </p>
          <button
            type="button"
            onClick={startOver}
            className="press mt-8 inline-flex h-12 items-center rounded-control border border-on-accent/70 px-6 text-sm font-semibold hover:bg-on-accent hover:text-accent-fill focus-visible:outline-on-accent"
          >
            Dërgo një mesazh tjetër
          </button>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  required,
  textarea,
  autoComplete,
  minLength,
  maxLength,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  textarea?: boolean;
  autoComplete?: string;
  minLength?: number;
  maxLength: number;
}) {
  const id = `kontakt-${name}`;
  // A bounded box (line-strong clears the 3:1 non-text contrast floor) reads
  // as "type here" to non-technical visitors; focus adds an accent ring.
  const inputClasses =
    "block w-full rounded-control border border-hairline-strong bg-surface px-4 py-3 text-base text-fg transition-colors placeholder:text-sm placeholder:text-fg-placeholder hover:border-fg-muted focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent-soft";
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-fg">
        {label}
        {required && (
          <span className="ml-1 text-accent" aria-hidden>
            *
          </span>
        )}
      </label>
      {textarea ? (
        <textarea
          id={id}
          name={name}
          rows={4}
          minLength={minLength}
          maxLength={maxLength}
          required={required}
          placeholder={placeholder}
          className={`${inputClasses} resize-y leading-relaxed`}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          minLength={minLength}
          maxLength={maxLength}
          required={required}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={inputClasses}
        />
      )}
    </div>
  );
}

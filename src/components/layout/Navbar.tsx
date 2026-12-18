"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/** Single primary navigation surface — footer handles fine-grain jumps. */
const links = [
  { href: "#punet", label: "Puna jonë" },
  { href: "#cmimet", label: "Çmimet" },
  { href: "#sherbimet", label: "Shërbimet" },
  { href: "#kontakt", label: "Kontakt" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  // Scroll-spy and the frosted bar both come from IntersectionObserver, so
  // nothing reads layout on every scroll event.
  useEffect(() => {
    const els = links
      .map((l) => document.getElementById(l.href.slice(1)))
      .filter((el): el is HTMLElement => el !== null);

    const sentinel = document.createElement("div");
    sentinel.ariaHidden = "true";
    sentinel.style.cssText =
      "position:absolute;top:8px;left:0;width:1px;height:1px;pointer-events:none;";
    document.body.appendChild(sentinel);

    const bar = new IntersectionObserver(([entry]) => {
      setScrolled(!entry.isIntersecting);
    });
    bar.observe(sentinel);

    const visible = new Map<Element, number>();
    const sections = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target, entry.intersectionRatio);
          else visible.delete(entry.target);
        }
        if (visible.size === 0) {
          setActive("");
          return;
        }
        let bestId = "";
        let best = -1;
        for (const [el, ratio] of visible) {
          if (ratio < best) continue;
          best = ratio;
          bestId = el.id;
        }
        setActive(bestId);
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    els.forEach((el) => sections.observe(el));

    return () => {
      bar.disconnect();
      sections.disconnect();
      sentinel.remove();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    const onOutside = (e: Event) => {
      if (e.target instanceof Node && !header.current?.contains(e.target)) setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header ref={header} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
      <div
        className={cn(
          "mx-auto flex w-full max-w-6xl items-center justify-between gap-4 rounded-card border px-4 py-2.5 transition-[background-color,border-color,box-shadow] duration-300",
          // At the top it sits on the navy hero, so it borrows the hero's
          // palette; once scrolled it becomes the frosted bar.
          scrolled || open ? "nav-surface" : "ink-tokens border-transparent"
        )}
      >
        <Logo />

        <nav className="hidden lg:block" aria-label="Navigimi kryesor">
          <ul className="flex items-center gap-8">
            {links.map((l) => {
              const isActive = active === l.href.slice(1);
              return (
                <li key={l.href}>
                  <a
                    href={l.href}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      // The underline is the "new" effect: it slides in under
                      // the current section's link as you scroll.
                      "relative py-1 text-sm font-medium transition-colors duration-200 hover:text-fg",
                      "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-accent after:transition-transform after:duration-300 after:ease-out-soft",
                      isActive
                        ? "text-fg after:scale-x-100"
                        : "text-fg-muted after:scale-x-0"
                    )}
                  >
                    {l.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ButtonLink href="#kontakt" size="sm" className="hidden lg:inline-flex">
            Merr ofertë falas
          </ButtonLink>
          <button
            ref={trigger}
            type="button"
            aria-expanded={open}
            aria-controls="menu-celular"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-9 items-center rounded-control border border-hairline-strong px-4 text-sm font-semibold text-fg transition-colors hover:border-accent hover:text-accent lg:hidden"
          >
            {open ? "Mbyll" : "Menu"}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="menu-celular"
          className="card mx-auto mt-2 max-h-[calc(100dvh-6rem)] max-w-6xl overflow-y-auto p-2 shadow-raised lg:hidden"
        >
          <nav aria-label="Menuja për celular">
            <ul>
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-control px-4 py-3.5 text-base font-medium text-fg transition-colors hover:bg-canvas-raised"
                  >
                    {l.label}
                    <span aria-hidden className="text-accent">→</span>
                  </a>
                </li>
              ))}
              <li className="p-2">
                <ButtonLink
                  href="#kontakt"
                  onClick={() => setOpen(false)}
                  className="w-full"
                >
                  Merr ofertë falas
                </ButtonLink>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}

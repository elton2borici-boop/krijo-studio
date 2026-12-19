"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { ButtonLink } from "@/components/ui/Button";
import { IconSwap } from "@/components/ui/IconSwap";
import { durationForUse } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Three places to go, plus the button. "Kontakt" was a fourth link to the
    same spot as the button; the footer handles fine-grain jumps. */
const links = [
  { href: "#punet", label: "Puna jonë" },
  { href: "#cmimet", label: "Çmimet" },
  { href: "#sherbimet", label: "Shërbimet" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [opens, setOpens] = useState(0);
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
      {/* The bar itself grows to hold the phone menu; nothing drops out of it. */}
      <div
        className={cn(
          "mx-auto w-full max-w-6xl rounded-card border transition-[background-color,border-color,box-shadow] duration-200",
          // At the top it sits on the navy hero, so it borrows the hero's
          // palette; once scrolled it becomes the frosted bar.
          scrolled || open ? "nav-surface" : "ink-tokens border-transparent",
          open && "bg-surface"
        )}
      >
        <div className="flex items-center justify-between gap-4 py-1.5 pr-1.5 pl-4">
          <Logo />

          <nav className="hidden lg:block" aria-label="Navigimi kryesor">
            <ul className="flex items-center">
              {links.map((l) => {
                const isActive = active === l.href.slice(1);
                return (
                  <li key={l.href}>
                    {/* Used constantly, so the marker just appears. */}
                    <a
                      href={l.href}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "relative flex h-11 items-center px-5 text-sm font-medium hover:text-fg",
                        isActive
                          ? "text-fg after:absolute after:inset-x-5 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-accent"
                          : "text-fg-muted"
                      )}
                    >
                      {l.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <ButtonLink href="#kontakt" size="sm" onClick={() => setOpen(false)}>
              <span>
                Merr ofertë<span className="hidden sm:inline"> falas</span>
              </span>
            </ButtonLink>
            <button
              ref={trigger}
              type="button"
              aria-expanded={open}
              aria-controls="menu-celular"
              aria-label={open ? "Mbyll menunë" : "Hap menunë"}
              onClick={() => {
                if (!open) setOpens((n) => n + 1);
                setOpen(!open);
              }}
              className="press grid size-11 place-items-center rounded-control text-fg hover:text-accent lg:hidden"
            >
              <IconSwap
                icons={["menu", "close"]}
                active={open ? "close" : "menu"}
                className="size-5"
              />
            </button>
          </div>
        </div>

        <div
          id="menu-celular"
          inert={!open}
          className={cn(
            "grid transition-[grid-template-rows] ease-out-soft lg:hidden",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          )}
          style={{ transitionDuration: `${durationForUse(opens)}ms` }}
        >
          <nav aria-label="Menuja për celular" className="max-h-[calc(100dvh-5rem)] overflow-y-auto">
            <ul className="px-2 pb-2">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-14 items-center rounded-control px-2 font-display text-xl font-bold text-fg active:bg-canvas-raised"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { IconSwap } from "./IconSwap";
import { cn } from "@/lib/utils";

/** Copies `value`; the button itself confirms it, then settles back. */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return; // Clipboard blocked: the address is still there to select.
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "press inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-control text-sm font-medium hover:text-fg sm:px-3",
        copied ? "pulse-confirm text-accent" : "text-fg-muted"
      )}
    >
      <IconSwap icons={["copy", "check"]} active={copied ? "check" : "copy"} />
      {/* Icon only on phones, where the label would wrap under the value. */}
      <span aria-live="polite" className="max-sm:sr-only">
        {copied ? "U kopjua" : "Kopjo"}
        {!copied && <span className="sr-only"> {label}</span>}
      </span>
    </button>
  );
}

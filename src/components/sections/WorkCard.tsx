"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { EASE_OUT, prefersReducedMotion } from "@/lib/motion";
import { Button } from "@/components/ui/Button";

/** Width the mocks are drawn at, and the height of a whole frame at it. */
const MOCK_WIDTH = 360;
const MOCK_HEIGHT = 306;

const fullSize: Keyframe = { opacity: 1, transform: "none" };

/**
 * A portfolio piece that grows to full size.
 *
 * The mocks are drawn at 6–13px type to fit a ~360px card, which makes their
 * micro-copy — the actual menu, the actual prices — illegible where it matters
 * most. Clicking one opens the same markup in a native <dialog>, starting from
 * exactly where the thumbnail sits and growing from there, while the thumbnail
 * hides. The eye follows one object the whole way, and back again on close.
 *
 * `zoom` rather than `transform: scale()` for the final size because zoom
 * participates in layout: the frame's aspect-ratio box grows with the type
 * instead of overflowing a box sized for the unscaled content.
 */
export function WorkCard({
  domain,
  title,
  caption,
  underlay,
  wipeMs = 0,
  large = false,
  children,
}: {
  domain: string;
  title: string;
  caption: string;
  /** The page shown before this one, covered as the new one wipes in. */
  underlay?: React.ReactNode;
  wipeMs?: number;
  /** Draws the thumbnail at 1.4× from 640px up (see .work-thumb-lg). */
  large?: boolean;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  /** Zoom of the enlarged copy; null while closed, so it stays out of the
      document until someone asks for it. */
  const [zoom, setZoom] = useState<number | null>(null);
  const open = zoom !== null;

  function expand() {
    setZoom(
      Math.min(
        2,
        (window.innerWidth - 24) / MOCK_WIDTH,
        Math.max(0.9, (window.innerHeight - 160) / MOCK_HEIGHT)
      )
    );
  }

  /** The keyframe that puts the enlarged frame on top of the thumbnail. With
      reduced motion it fades in place instead of travelling. */
  function onThumbnail(): Keyframe {
    if (prefersReducedMotion()) return { opacity: 0, transform: "none" };
    const from = thumbRef.current!.getBoundingClientRect();
    const to = frameRef.current!.getBoundingClientRect();
    return {
      opacity: 1,
      transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`,
    };
  }

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    frameRef.current?.animate([onThumbnail(), fullSize], {
      duration: 360,
      easing: EASE_OUT,
    });
    // Any way of closing ends here, so focus returns to the thumbnail.
    const onClose = () => setZoom(null);
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, [open]);

  function close() {
    const dialog = dialogRef.current;
    const frame = frameRef.current;
    if (!dialog || !frame || "closing" in dialog.dataset) return;
    dialog.dataset.closing = "";
    const shrink = frame.animate([fullSize, onThumbnail()], {
      duration: 260,
      easing: EASE_OUT,
      fill: "forwards",
    });
    shrink.onfinish = () => dialog.close();
  }

  return (
    <article className="group w-full">
      <button
        type="button"
        onClick={expand}
        className="block w-full cursor-zoom-in rounded-card text-left focus-visible:outline-offset-4"
      >
        <span className="sr-only">Shiko {title} nga afër</span>
        {/* The thumbnail is a picture of a page; its micro-copy is read in
            the dialog, at a legible size. */}
        <span
          ref={thumbRef}
          aria-hidden
          className={cn("mx-auto block", large && "sm:w-fit", open && "invisible")}
        >
          <span className={cn("block", large && "work-thumb-lg")}>
            <BrowserFrame domain={domain} interactive>
              {underlay && <div className="absolute inset-0">{underlay}</div>}
              <div
                key={domain}
                className={cn("relative h-full", wipeMs > 0 && "wipe-down")}
                style={{ "--wipe": `${wipeMs}ms` } as React.CSSProperties}
              >
                {children}
              </div>
            </BrowserFrame>
          </span>
        </span>
      </button>

      <h3 className="mt-5 font-display text-lg font-semibold text-fg">
        {title}
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-fg-muted">{caption}</p>

      {open && (
        <dialog
          ref={dialogRef}
          className="work-dialog"
          aria-label={title}
          onCancel={(e) => {
            // Escape shrinks it back too, rather than cutting it off.
            e.preventDefault();
            close();
          }}
          onClick={(e) => {
            if (!(e.target as Element).closest("[data-keep-open]")) close();
          }}
        >
          <div className="flex min-h-full flex-col items-center justify-center gap-4 p-3">
            <div
              data-keep-open
              className="work-dialog-bar flex items-center justify-between gap-4"
              style={{ width: MOCK_WIDTH * zoom, maxWidth: "100%" }}
            >
              <div className="min-w-0">
                <h3 className="truncate font-display text-lg font-semibold text-fg">
                  {title}
                </h3>
                <p className="text-sm leading-snug text-fg-muted">{caption}</p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={close}
                className="shrink-0"
              >
                Mbyll
              </Button>
            </div>

            <div ref={frameRef} data-keep-open className="origin-top-left">
              <div style={{ zoom, width: MOCK_WIDTH }}>
                <BrowserFrame domain={domain}>{children}</BrowserFrame>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </article>
  );
}

function BrowserFrame({
  domain,
  children,
  interactive = false,
}: {
  domain: string;
  children: React.ReactNode;
  /** Border responds on hover so the frame reads as something to open. */
  interactive?: boolean;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-card border border-hairline bg-canvas-raised",
        interactive &&
          "transition-colors duration-150 group-hover:border-accent"
      )}
    >
      <div className="px-3 py-2">
        <div className="truncate rounded-md border border-hairline bg-surface px-2.5 py-1 text-center text-[9px] text-fg-muted">
          {domain}
        </div>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden border-t border-hairline bg-surface">
        {children}
      </div>
    </div>
  );
}

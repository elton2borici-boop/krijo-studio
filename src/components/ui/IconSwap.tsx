import { cn } from "@/lib/utils";

/* 16px line icons that trade places in a control. */
const paths = {
  plus: <path d="M8 3v10M3 8h10" />,
  minus: <path d="M3 8h10" />,
  menu: <path d="M2 5h12M2 11h12" />,
  close: <path d="m3.5 3.5 9 9M12.5 3.5l-9 9" />,
  arrow: <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />,
  spinner: <path d="M8 2a6 6 0 1 1-6 6" className="icon-spin" />,
  check: <path d="m3 8.5 3.2 3.2L13 4.8" />,
  copy: (
    <>
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" />
    </>
  ),
};

export type IconName = keyof typeof paths;

/**
 * Crossfades between icons through a short blur, so one reads as turning into
 * the other instead of being replaced. Decorative: label the control itself.
 */
export function IconSwap({
  icons,
  active,
  className,
}: {
  icons: readonly IconName[];
  active: IconName;
  className?: string;
}) {
  return (
    <span aria-hidden className={cn("icon-swap size-4", className)}>
      {icons.map((name) => (
        <svg
          key={name}
          viewBox="0 0 16 16"
          data-active={name === active}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {paths[name]}
        </svg>
      ))}
    </span>
  );
}

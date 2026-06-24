import { cn } from "@/src/lib/utils";

/**
 * The Mindbowser symbol — two interlocking right-pointing chevrons forming the
 * "pulse" mark (the visual heartbeat of the brand). Reproduced as clean vector
 * geometry per the brand guideline. Uses `currentColor` so callers control hue.
 */
export function MindbowserMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 43"
      role="img"
      aria-label="Mindbowser"
      className={cn("h-6 w-auto", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={5.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="8,5 32,15 8,25" />
      <polyline points="8,18 32,28 8,38" />
    </svg>
  );
}

/**
 * Full DevKit lockup: the teal pulse mark + the "DevKit" wordmark set in the
 * brand display face (Poppins). The teal accent on the final glyph echoes the
 * teal "w" of the Mindbowser wordmark.
 */
export function DevKitLogo({
  className,
  markClassName,
  showByline = false,
}: {
  className?: string;
  markClassName?: string;
  showByline?: boolean;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <MindbowserMark className={cn("h-7 text-accent", markClassName)} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.15rem] font-semibold tracking-tight text-foreground">
          Dev<span className="text-accent">Kit</span>
        </span>
        {showByline && (
          <span className="mt-0.5 text-[0.6rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            by Mindbowser
          </span>
        )}
      </span>
    </span>
  );
}

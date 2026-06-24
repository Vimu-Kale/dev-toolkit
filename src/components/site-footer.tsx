import { ShieldOff, WifiOff, EyeOff, Monitor, Heart } from "lucide-react";
import { MindbowserMark } from "@/src/components/brand/logo";

const signals = [
  { icon: ShieldOff, label: "100% client-side" },
  { icon: WifiOff, label: "Works offline" },
  { icon: EyeOff, label: "No telemetry" },
  { icon: Monitor, label: "Web + desktop" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border">
      <div className="container flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <MindbowserMark className="h-6 text-accent" />
          <div className="text-sm">
            <span className="font-display font-semibold text-foreground">
              Dev<span className="text-accent">Kit</span>
            </span>
            <span className="text-muted-foreground"> — an internal tool by Mindbowser.</span>
          </div>
        </div>

        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {signals.map((s) => (
            <li key={s.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <s.icon className="size-3.5 text-accent" />
              {s.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t border-border/60">
        <div className="container flex flex-col gap-2 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>
            Your data never leaves your device. No inputs or outputs are ever transmitted or logged.
          </span>
          <span className="flex items-center gap-1.5">
            Made with
            <Heart className="size-3.5 fill-brand-purple text-brand-purple" />
            by
            <a
              href="https://github.com/Vimu-Kale"
              target="_blank"
              rel="noreferrer noopener"
              className="font-medium text-foreground transition-colors hover:text-accent"
            >
              ethchor
            </a>
            <span className="text-muted-foreground/70">(Vimu Kale)</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

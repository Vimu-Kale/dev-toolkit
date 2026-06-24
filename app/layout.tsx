import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { SiteHeader } from "@/src/components/site-header";
import { SiteFooter } from "@/src/components/site-footer";

/**
 * Content-Security-Policy — the anti-exfiltration guarantee for the SHIPPED
 * (production) build.
 *   connect-src 'none'  → no fetch / XHR / WebSocket to anywhere, ever.
 *   form-action 'none'  → forms cannot post data out.
 *   object/base/frame   → locked down.
 * Static-exported Next inlines its hydration scripts and Tailwind injects
 * inline styles, so 'unsafe-inline' is required for script/style (no server
 * exists to issue per-request nonces). The data-leak control is connect-src,
 * not script-src — see README threat model.
 *
 * This is applied ONLY in production. `next dev` (Turbopack/HMR) relies on
 * eval and a WebSocket connection, which `connect-src 'none'` + no
 * 'unsafe-eval' would block — breaking hydration. Dev is local-only and never
 * shipped, so the strict policy is gated to the build that actually ships.
 */
const isProd = process.env.NODE_ENV === "production";

const CSP = [
  "default-src 'self'",
  "connect-src 'none'",
  "img-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline'",
  // Monaco runs its language services in same-origin blob workers. They make
  // no network calls, so connect-src 'none' (the anti-exfiltration control)
  // is untouched — data still cannot leave the device.
  "worker-src 'self' blob:",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ");

export const metadata: Metadata = {
  title: {
    default: "DevKit — On-device developer tools by Mindbowser",
    template: "%s · DevKit",
  },
  description:
    "Base64, JSON, JWT, hashing, diffing and more — running 100% in your browser. Your data never leaves your device. An internal developer toolkit by Mindbowser.",
  applicationName: "DevKit",
  authors: [{ name: "Mindbowser" }],
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#7133AE",
  width: "device-width",
  initialScale: 1,
};

const themeScript = `(function(){try{var s=localStorage.getItem('devkit.theme');var t='dark';if(s){var p=JSON.parse(s);if(p&&p.state&&p.state.theme)t=p.state.theme;}var dark=t!=='light';document.documentElement.classList.toggle('dark',dark);document.documentElement.style.colorScheme=dark?'dark':'light';}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        {isProd && <meta httpEquiv="Content-Security-Policy" content={CSP} />}
        <meta name="referrer" content="no-referrer" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen antialiased">
        <Providers>
          <div className="relative flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}

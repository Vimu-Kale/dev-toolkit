import * as React from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Internal navigation uses real anchors (full document loads) rather than
 * client-side RSC fetches. This keeps the CSP `connect-src 'none'` guarantee
 * absolute — there is genuinely no fetch/XHR anywhere in the app, so the
 * network tab stays empty after first load. Each tool is its own static page.
 */
export function hrefFor(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  const clean = path === "/" ? "/" : path.replace(/\/?$/, "/"); // trailingSlash
  return `${BASE}${clean === "/" ? "/" : clean}`;
}

export const AppLink = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
>(({ href, children, ...props }, ref) => (
  <a ref={ref} href={hrefFor(href)} {...props}>
    {children}
  </a>
));
AppLink.displayName = "AppLink";

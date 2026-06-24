/**
 * URL parsing primitives, built on the standard `URL` constructor so behaviour
 * matches the browser exactly. Pure and deterministic.
 */

export interface UrlParam {
  key: string;
  value: string;
}

export interface ParsedUrl {
  href: string;
  protocol: string;
  origin: string;
  username: string;
  password: string;
  host: string;
  hostname: string;
  port: string;
  pathname: string;
  search: string;
  hash: string;
  params: UrlParam[];
}

/**
 * Parse a URL into its components. Throws a clear error when the input is not a
 * valid absolute URL (e.g. missing scheme). Duplicate query keys are preserved
 * in order.
 */
export function parseUrl(input: string): ParsedUrl {
  const trimmed = input.trim();
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    throw new Error("Not a valid URL — include a scheme like https://");
  }

  const params: UrlParam[] = [];
  for (const [key, value] of url.searchParams.entries()) {
    params.push({ key, value });
  }

  return {
    href: url.href,
    protocol: url.protocol,
    origin: url.origin,
    username: url.username,
    password: url.password,
    host: url.host,
    hostname: url.hostname,
    port: url.port,
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
    params,
  };
}

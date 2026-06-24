/**
 * DevKit — shared Next.js config for both build targets.
 *
 * Two targets, one frontend:
 *   - GitHub Pages (web)  => NEXT_PUBLIC_DEPLOY_TARGET=pages  (needs basePath)
 *   - Tauri (desktop)     => no env                            (served at root, NO basePath)
 *
 * The whole app is a fully static export (`output: 'export'`). No SSR, no API
 * routes, no server components needing a runtime. Next.js is used purely as a
 * static React framework + file router.
 */
const isPages = process.env.NEXT_PUBLIC_DEPLOY_TARGET === "pages";
// `output: 'export'` over-constrains `next dev`'s dynamic routes (it demands
// generateStaticParams in a way that errors in the dev server even when
// present). Static export only matters for `next build`, so gate it to
// production — dev runs normally, every production build still exports.
const isDev = process.env.NODE_ENV === "development";

// GitHub *project* pages are served under /<repo>/. Change to your repo name,
// or drop basePath/assetPrefix entirely for a <user>.github.io root or custom domain.
const repo = "dev-toolkit";

/** @type {import('next').NextConfig} */
export default {
  output: isDev ? undefined : "export", // fully static for builds (GH Pages + Tauri)
  trailingSlash: true, // GH Pages serves /tools/base64/ cleanly
  images: { unoptimized: true }, // no Image Optimization server
  basePath: isPages ? `/${repo}` : "",
  assetPrefix: isPages ? `/${repo}/` : "",
  // Surface the resolved base path to the client (for building <img>/asset URLs).
  env: {
    NEXT_PUBLIC_BASE_PATH: isPages ? `/${repo}` : "",
  },
  reactStrictMode: true,
};

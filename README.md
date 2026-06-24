<div align="center">

# DevKit

**An internal developer utility toolkit by [Mindbowser](https://mindbowser.com).**
Base64, JSON, JWT, hashing, diffing, conversions and more — running **100% on your device.**

`100% client-side` · `Works offline` · `No telemetry` · `Web + Desktop`

</div>

---

## Why DevKit exists

Engineers reach for small tools dozens of times a day — and reflexively paste internal payloads, tokens, configs, and production-like data into random third-party websites (`jwt.io`, "json-formatter dot com", "base64decode dot org"). **Every paste is a potential data leak and a compliance liability.**

DevKit replaces that habit with a single trusted, in-house tool where **nothing is ever transmitted off the machine.** That constraint isn't a limitation — it *is* the primary security control.

> Stop pasting sensitive data into random websites. DevKit runs entirely on your device — your data never leaves it.

## Architecture in one line

**100% client-side. No backend. No server. No network calls at runtime.** All transform logic lives in shared, pure TypeScript so the web build and the desktop build run byte-identical logic. Next.js is used purely as a static React framework (file routing + DX) with a fully static export; Tauri wraps that same export as a hardened native shell.

```mermaid
flowchart TD
    subgraph FE["Shared frontend · Next.js App Router (static export)"]
        direction LR
        REG["Tool registry"] --> NAV["Homepage · search · ⌘K palette · routing"]
        REG --> ROUTES["Static route per tool<br/>(generateStaticParams)"]
        LOGIC["Pure, tested transform logic<br/>src/lib · src/tools/*/logic"] --> WC["Web Crypto API<br/>(AES-GCM · PBKDF2 · SHA-2 · HMAC)"]
    end

    FE -->|"build: pnpm build:pages"| PAGES["GitHub Pages<br/>web · basePath · CSP connect-src 'none'"]
    FE -->|"build: pnpm build"| TAURI["Tauri v2 desktop<br/>hardened shell · capability denials"]

    classDef surface fill:#7133AE22,stroke:#7133AE,color:#7133AE;
    classDef shell fill:#38B8B322,stroke:#38B8B3,color:#1A0F2C;
    class PAGES,TAURI shell;
```

## Tooling

19 tools across 7 categories, all generated from a single registry:

| Category | Tools |
|---|---|
| **Encoding & Decoding** | Base64 ★, URL encode/decode, HTML entities, Number base converter |
| **Crypto & Security** | Encrypt/Decrypt (AES-GCM) ★, Hash (SHA family), HMAC, JWT inspector, Password generator |
| **Data Formats** | JSON viewer/formatter ★, JSON diff ★ |
| **Text & String** | Case converter, Line tools, Word/char counter |
| **Network & Web** | URL parser |
| **Time & Identifiers** | Unix timestamp converter, UUID generator |
| **Generators & Misc** | Regex tester, Color converter |

★ = core tools. A global **⌘K / Ctrl-K** command palette jumps to any tool.

## Tech stack

- **Next.js 16 (App Router) + React 19 + TypeScript (strict)** — `output: 'export'`, no SSR / API routes / server components. Every tool page is a client component loaded with `ssr:false`. Dev runs on Turbopack; production builds use the `--webpack` flag (Turbopack's production builder doesn't yet support `output: 'export'`).
- **Tailwind CSS** + a small shadcn-style component kit + **lucide-react** icons.
- **Monaco editor** (the editor that powers VS Code) for the code/data tools (JSON formatter, JSON diff, regex) — **self-hosted** (no CDN) and themed to the brand palette in dark + light.
- **Zustand** for the little cross-component state that exists (theme, opt-in recents).
- **Web Crypto API** (`crypto.subtle`) for all real cryptography — AES-GCM, PBKDF2, SHA-2, HMAC. Never hand-rolled.
- **Vitest** — every pure transform function is unit-tested (178 tests).
- Fonts (**Poppins**, **Inter**, **JetBrains Mono**) are bundled and self-hosted via `@fontsource` — no Google Fonts, no CDN.
- Package manager: **pnpm**.

## Brand

DevKit is styled with the Mindbowser brand system: primary **Purple `#7133AE`** ("intelligent intuition") and **Teal-Green `#38B8B3`** ("the pulse of human wellness"), the `#7133AE → #A833D3` gradient, Poppins for display and Inter for body. The app mark is the Mindbowser chevron "pulse" symbol.

---

## Security & trust model

### The anti-leak guarantee is structural

There is **no code path for data to leave the device** — by design, not by policy:

- **Web build CSP** (meta tag, in `app/layout.tsx`; applied in production builds):
  ```
  default-src 'self'; connect-src 'none'; img-src 'self' data:;
  style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline';
  worker-src 'self' blob:; font-src 'self'; object-src 'none';
  base-uri 'self'; form-action 'none'; frame-ancestors 'none'
  ```
  `connect-src 'none'` is the hard anti-exfiltration control: no `fetch` / `XHR` / `WebSocket` to anywhere, ever. `form-action 'none'` means forms can't post out. The network tab is empty after first load. (Internal navigation uses full document loads, not client-side data fetches, so even SPA navigation makes zero requests.)
- **Tauri build** mirrors that CSP **and** denies capabilities natively: `capabilities/default.json` grants only window controls + secure clipboard. No `http`, `shell`, `process`, or broad `fs` permission is granted, so egress is impossible at the native layer — stronger than a browser CSP alone.
- **No runtime third-party requests.** Fonts, libraries, **and the Monaco editor** are all bundled / self-hosted (`scripts/copy-monaco.mjs` copies Monaco to `public/monaco`). No CDN, no analytics, no error-reporting SDK.

> **On `script-src 'unsafe-inline'`:** statically-exported Next.js inlines its hydration scripts and Tailwind injects inline styles, and there is no server to issue per-request nonces. So `'unsafe-inline'` is required for `script`/`style`. This is an honest trade-off: the data-leak control is `connect-src 'none'`, not `script-src`. The XSS surface is small — tools render user input as escaped text, never as HTML.
>
> **On `worker-src 'self' blob:`:** the Monaco editor runs its language services in same-origin blob workers. They make no network calls, so `connect-src 'none'` — the anti-exfiltration guarantee — is untouched.

### Data handling

- **In-memory by default.** Tool inputs/outputs live only in memory and are gone on refresh/close. Because navigation is a full page load, leaving any tool discards its state — sensitive tools (crypto, JWT, HMAC, passwords) clear themselves by construction.
- **No I/O is ever logged.** The app records no inputs or outputs anywhere.
- **Opt-in local convenience only.** A "recently used" list stores **tool IDs only** (which tools you opened — never their data) in `localStorage`, and can be disabled/cleared. Theme preference is likewise local. Crypto/secret tool I/O is never persisted.

### Access control & audit — be honest about the layer

A purely client-side app **cannot** produce a tamper-proof centralized audit trail (that needs a backend we deliberately don't have). So access control and audit live at the **distribution layer**, not inside the app:

- **The Tauri desktop app is the controlled, "official" internal distribution.** Ship it via MDM / your internal app catalog; that managed distribution + device management is your access-control and audit layer. It is also the most locked-down surface (no browser, no extensions, native egress denied).
- **GitHub Pages is the convenient web version.** Public GitHub Pages provides **no identity and no access logs**. For *data confidentiality* this is fine — DevKit processes nothing server-side, so a public tool leaks no data regardless of who loads it, and the source is safe to be public (no secrets). For *SOC 2 access-control + audit-trail* requirements it is not sufficient, so gate it if compliance requires:
  - (a) custom domain + **Cloudflare Access / an identity-aware proxy** in front (identity + logs), or
  - (b) **GitHub Enterprise** private Pages, or
  - (c) consciously accept it as a public, zero-data tool and rely on the structural no-egress guarantee.

  **Chosen posture for this repo:** the Tauri build is the controlled surface (access + audit via managed distribution); the GitHub Pages build is treated as a convenience surface to be gated per the options above before any compliance reliance.

### Threat boundary

The trust boundary is the **webview sandbox + the distribution/access layer**. DevKit is **not** protected against a compromised endpoint or a malicious browser extension — that's an endpoint-security concern, outside DevKit's control.

| SOC 2 criterion | How DevKit addresses it |
|---|---|
| **Confidentiality** | Data never leaves the browser/webview. No egress (CSP `connect-src 'none'` + Tauri capability denials). No server to breach. |
| **Processing Integrity** | All transforms are pure, deterministic, unit-tested. Crypto uses Web Crypto primitives, never custom code. |
| **Security (access)** | Distribution-layer concern: managed Tauri distribution; gated/accepted web Pages. |
| **Availability** | Static assets + offline Tauri binary. No backend to go down. |
| **Privacy** | Nothing transmitted or stored server-side; no tracking. |

---

## Development

```bash
pnpm install        # dependencies (esbuild build is pre-approved in pnpm-workspace.yaml)
pnpm dev            # http://localhost:3000
pnpm test           # run the Vitest suite
pnpm build          # static export to ./out (desktop / root target, no basePath)
pnpm build:pages    # static export with the GitHub Pages basePath
```

### Two build targets, one frontend

The only difference is `basePath`, toggled by an env var (`next.config.mjs`):

- **GitHub Pages** → `NEXT_PUBLIC_DEPLOY_TARGET=pages` (project pages live under `/<repo>/`, so a `basePath` is required). The CI workflow also `touch`es `out/.nojekyll` because Next emits a `_next/` directory Jekyll would strip.
- **Tauri desktop** → no env (served at the webview root, **no** basePath). `beforeBuildCommand` runs `pnpm build`; `frontendDist` is `../out`.

> Deploying to a `<user>.github.io` root repo or a custom domain? Drop `basePath`/`assetPrefix` in `next.config.mjs`.

### GitHub Pages

`.github/workflows/deploy.yml` builds and deploys on push to `main`. In the repo settings, set **Pages → Source: GitHub Actions**.

### Desktop (Tauri v2)

```bash
pnpm tauri dev                      # run the desktop app against the dev server
pnpm tauri build                    # produce a native installer for your OS
pnpm tauri icon src-tauri/icons/app-icon.png   # regenerate the full cross-platform icon set (incl. .ico)
```

Requires the Rust toolchain. Icons for macOS dev/bundle are committed; run `tauri icon` to generate the complete set (Windows `.ico`, etc.) before a release.

---

## Installing the desktop app

The desktop build is the controlled, "official" distribution (see the access-control section). Installers are published on the repo's **[Releases](https://github.com/Vimu-Kale/dev-toolkit/releases)** page:

| Platform | Download |
|---|---|
| **macOS** | `DevKit_x.y.z_universal.dmg` (Apple Silicon + Intel) |
| **Windows** | `DevKit_x.y.z_x64-setup.exe` (NSIS) or `.msi` |
| **Linux** | `.AppImage` or `.deb` |

> **Unsigned builds.** These installers aren't code-signed yet, so the OS will warn:
> - **macOS** — right-click the app → **Open**, then confirm (Gatekeeper).
> - **Windows** — **More info** → **Run anyway** (SmartScreen).
>
> To ship signed builds, add the signing secrets to the release workflow (Apple: `APPLE_CERTIFICATE`/`APPLE_SIGNING_IDENTITY`/notarization; Windows: a code-signing cert) — see the [`tauri-action`](https://github.com/tauri-apps/tauri-action) docs.

**How releases are produced.** `.github/workflows/release.yml` builds the installers on macOS, Windows and Linux runners and attaches them to a **draft** GitHub Release. Cut a release by pushing a version tag:

```bash
git tag v0.1.0
git push origin v0.1.0
```

Then review the draft release in the Actions/Releases UI and publish it. (For managed internal distribution, ship these installers via your MDM / app catalog rather than the public Releases page.)

---

## Adding a tool

DevKit is registry-driven — adding a tool is one folder + one registry entry.

1. Create `src/tools/<id>/`:
   - `meta.ts` *(optional — metadata can live inline in the registry)*
   - `logic.ts` — **pure, deterministic** transform functions (no UI, no DOM)
   - `logic.test.ts` — Vitest unit tests for the logic
   - `ui.tsx` — `"use client"` component, `export default`. It renders only the tool body; the page wraps it in the shared `ToolShell` (title, "stays-on-device" badge, related tools).
2. Add one entry to `src/tools/registry.ts`:
   ```ts
   {
     id: "my-tool",
     name: "My Tool",
     category: "text",
     description: "One-line description shown on the homepage card.",
     keywords: ["my", "tool", "search", "terms"],
     icon: SomeLucideIcon,
     sensitive: false,            // true => extra stays-local affordances
     load: () => import("./my-tool/ui"),
   }
   ```

That's it. The homepage card, the `/tools/my-tool` static route, and the command-palette entry are all generated automatically.

### Conventions

- Shared building blocks: `ToolPanel`, `SplitLayout`, `Field`, `Stats`, `StatusNote` (`src/components/tool/parts.tsx`) and `CopyButton`.
- Byte/encoding helpers: `src/lib/bytes.ts`. Real crypto: `src/lib/crypto.ts` (Web Crypto only).
- Surface precise errors ("Invalid Base64 at position 14", "JSON error at line 3, column 5").
- Treat all input as production-sensitive. Default to no persistence. Never persist secrets, keys, tokens, or crypto-tool I/O.

---

<div align="center">
<sub>DevKit — your data never leaves your device. An internal tool by Mindbowser.</sub>
</div>

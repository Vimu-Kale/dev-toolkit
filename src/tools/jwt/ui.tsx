"use client";

import * as React from "react";
import {
  Eye,
  EyeOff,
  Trash2,
  Loader2,
  ShieldCheck,
  ShieldQuestion,
  Info,
  KeyRound,
} from "lucide-react";
import {
  decodeJwt,
  humanizeClaimTime,
  isExpired,
  isNotYetValid,
  getStandardClaims,
  verifyHs,
  isHsAlg,
  algFamily,
  claimLabel,
  type DecodedJwt,
} from "./logic";
import { JsonTree } from "../json-format/tree";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, StatusNote, SplitLayout, Field } from "@/src/components/tool/parts";
import { cn } from "@/src/lib/utils";

// The canonical jwt.io HS256 example (secret: "your-256-bit-secret").
const SAMPLE_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

const EPOCH_CLAIMS = ["iat", "nbf", "exp"] as const;

// Distinct brand colors for the three segments, matching the JSON tree palette.
const SEGMENT_STYLES = {
  header: "text-[#9F70D7]", // purple — same hue the tree uses for numbers
  payload: "text-accent", // teal
  signature: "text-success", // green
} as const;

type VerifyState =
  | { status: "idle" }
  | { status: "busy" }
  | { status: "valid" }
  | { status: "invalid" }
  | { status: "error"; message: string };

export default function JwtTool() {
  const [token, setToken] = React.useState("");
  const [secret, setSecret] = React.useState("");
  const [showSecret, setShowSecret] = React.useState(false);
  const [verify, setVerify] = React.useState<VerifyState>({ status: "idle" });

  // Decode on every change — pure and cheap.
  const decoded = React.useMemo<
    { ok: true; value: DecodedJwt } | { ok: false; error: string } | null
  >(() => {
    if (!token.trim()) return null;
    try {
      return { ok: true, value: decodeJwt(token) };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }, [token]);

  // Reset any prior verification result whenever the token or secret changes.
  React.useEffect(() => {
    setVerify({ status: "idle" });
  }, [token, secret]);

  const jwt = decoded?.ok ? decoded.value : null;
  const alg = jwt?.header.alg;
  const family = algFamily(alg);
  const hs = isHsAlg(alg);

  const expired = jwt ? isExpired(jwt.payload) : null;
  const notYet = jwt ? isNotYetValid(jwt.payload) : null;
  const standardClaims = jwt ? getStandardClaims(jwt.payload) : [];
  const epochRows = jwt
    ? EPOCH_CLAIMS.filter((c) => typeof jwt.payload[c] === "number").map((c) => ({
        name: c,
        seconds: jwt.payload[c] as number,
      }))
    : [];

  const runVerify = async () => {
    setVerify({ status: "busy" });
    try {
      const ok = await verifyHs(token, secret);
      setVerify({ status: ok ? "valid" : "invalid" });
    } catch (e) {
      setVerify({ status: "error", message: (e as Error).message });
    }
  };

  return (
    <div className="space-y-4">
      <ToolPanel
        title="Encoded JWT"
        actions={
          <>
            {!token && (
              <Button variant="ghost" size="sm" onClick={() => setToken(SAMPLE_TOKEN)}>
                Sample
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              title="Clear"
              onClick={() => setToken("")}
              disabled={!token}
            >
              <Trash2 />
            </Button>
          </>
        }
        bodyClassName="p-0"
      >
        <Textarea
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Paste a JWT (header.payload.signature)…"
          className="min-h-[140px] rounded-none border-0 font-mono text-[13px] focus-visible:ring-0"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
        />
        {jwt && (
          <div className="border-t border-border bg-muted/30 px-3.5 py-2.5 font-mono text-[13px] leading-relaxed break-all">
            <span className={SEGMENT_STYLES.header}>{jwt.raw.header}</span>
            <span className="text-muted-foreground">.</span>
            <span className={SEGMENT_STYLES.payload}>{jwt.raw.payload}</span>
            <span className="text-muted-foreground">.</span>
            <span className={SEGMENT_STYLES.signature}>{jwt.raw.signature || "(unsigned)"}</span>
          </div>
        )}
      </ToolPanel>

      {decoded && !decoded.ok && <StatusNote status="error">{decoded.error}</StatusNote>}

      {jwt && (
        <>
          <SplitLayout>
            <ToolPanel
              title={
                <span className="inline-flex items-center gap-2">
                  <span className={cn("size-2 rounded-full bg-current", SEGMENT_STYLES.header)} />
                  Header
                </span>
              }
              actions={<CopyButton value={JSON.stringify(jwt.header, null, 2)} />}
              bodyClassName="p-0"
            >
              <div className="max-h-[300px] min-h-[120px] overflow-auto">
                <JsonTree value={jwt.header} />
              </div>
            </ToolPanel>

            <ToolPanel
              title={
                <span className="inline-flex items-center gap-2">
                  <span className={cn("size-2 rounded-full bg-current", SEGMENT_STYLES.payload)} />
                  Payload
                </span>
              }
              actions={<CopyButton value={JSON.stringify(jwt.payload, null, 2)} />}
              bodyClassName="p-0"
            >
              <div className="max-h-[300px] min-h-[120px] overflow-auto">
                <JsonTree value={jwt.payload} />
              </div>
            </ToolPanel>
          </SplitLayout>

          <ToolPanel title="Claims" actions={<ExpiryBadge expired={expired} notYet={notYet} />}>
            <div className="space-y-4 p-4">
              {epochRows.length > 0 ? (
                <div className="overflow-hidden rounded-lg border border-border">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                        <th className="px-3 py-2 font-medium">Claim</th>
                        <th className="px-3 py-2 font-medium">Timestamp (UTC)</th>
                        <th className="px-3 py-2 font-medium">Relative</th>
                      </tr>
                    </thead>
                    <tbody>
                      {epochRows.map(({ name, seconds }) => {
                        const t = humanizeClaimTime(seconds);
                        return (
                          <tr key={name} className="border-b border-border/60 last:border-0">
                            <td className="px-3 py-2 align-top">
                              <span className="font-mono text-foreground">{name}</span>
                              <span className="ml-2 text-xs text-muted-foreground">
                                {claimLabel(name)}
                              </span>
                            </td>
                            <td className="px-3 py-2 align-top font-mono text-xs text-foreground">
                              {t.iso}
                              <div className="text-muted-foreground">{seconds}</div>
                            </td>
                            <td className="px-3 py-2 align-top text-muted-foreground">
                              {t.relative}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No time-based claims (<code className="font-mono">exp</code>,{" "}
                  <code className="font-mono">iat</code>, <code className="font-mono">nbf</code>) in
                  this token.
                </p>
              )}

              {standardClaims.length > 0 && (
                <div className="flex flex-wrap gap-x-5 gap-y-1.5">
                  {standardClaims
                    .filter((c) => !EPOCH_CLAIMS.includes(c.name as (typeof EPOCH_CLAIMS)[number]))
                    .map((c) => (
                      <div key={c.name} className="flex items-baseline gap-1.5 text-sm">
                        <span className="font-mono font-medium text-foreground">
                          {String(c.value)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {c.name} · {c.label}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </ToolPanel>

          <ToolPanel
            title={
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="size-3.5" /> Verify signature
              </span>
            }
          >
            <div className="space-y-3 p-4">
              <div className="text-xs text-muted-foreground">
                Algorithm:{" "}
                <code className="font-mono text-accent">{String(alg ?? "—")}</code>
              </div>

              {hs ? (
                <>
                  <Field label="Secret" htmlFor="jwt-secret" hint="Never stored or transmitted">
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <Input
                          id="jwt-secret"
                          type={showSecret ? "text" : "password"}
                          value={secret}
                          onChange={(e) => setSecret(e.target.value)}
                          placeholder="HMAC shared secret…"
                          className="pr-10 font-mono"
                          autoComplete="off"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSecret((s) => !s)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          aria-label={showSecret ? "Hide secret" : "Show secret"}
                        >
                          {showSecret ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                      </div>
                      <Button
                        variant="gradient"
                        onClick={runVerify}
                        disabled={verify.status === "busy" || !secret}
                      >
                        {verify.status === "busy" ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <KeyRound className="size-4" />
                        )}
                        Verify
                      </Button>
                    </div>
                  </Field>

                  {verify.status === "valid" && (
                    <StatusNote status="ok">
                      Signature is valid — the token was signed with this secret.
                    </StatusNote>
                  )}
                  {verify.status === "invalid" && (
                    <StatusNote status="error">
                      Signature does not match this secret (or the token was tampered with).
                    </StatusNote>
                  )}
                  {verify.status === "error" && (
                    <StatusNote status="error">{verify.message}</StatusNote>
                  )}
                </>
              ) : (
                <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3.5 text-xs leading-relaxed text-muted-foreground">
                  {family === "none" ? (
                    <>
                      <ShieldQuestion className="mt-0.5 size-4 shrink-0 text-accent" />
                      <span>
                        This token uses{" "}
                        <code className="font-mono text-foreground">alg: none</code> — it is
                        unsigned, so there is nothing to verify. Decoded contents are shown above.
                      </span>
                    </>
                  ) : (
                    <>
                      <Info className="mt-0.5 size-4 shrink-0 text-accent" />
                      <span>
                        This token uses an asymmetric algorithm (
                        <code className="font-mono text-foreground">{String(alg)}</code>). Decode is
                        fully shown above, but signature verification for{" "}
                        {family === "RS" || family === "PS" ? "RSA" : "ECDSA"} algorithms requires a
                        public key and isn&apos;t supported here. HS256/384/512 verification is.
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          </ToolPanel>
        </>
      )}

      <div className="rounded-lg border border-border bg-muted/30 p-3.5 text-xs leading-relaxed text-muted-foreground">
        <span className="font-medium text-foreground">Heads up.</span> A JWT is signed, not
        encrypted — its header and payload are just Base64URL-encoded JSON that anyone can read.
        Never put secrets in the payload. All decoding and HMAC verification here runs entirely in
        your browser; nothing is transmitted.
      </div>
    </div>
  );
}

function ExpiryBadge({
  expired,
  notYet,
}: {
  expired: boolean | null;
  notYet: boolean | null;
}) {
  let label: string;
  let className: string;

  if (expired === null) {
    label = "No expiry";
    className = "border-border bg-muted text-muted-foreground";
  } else if (expired) {
    label = "Expired";
    className = "border-destructive/30 bg-destructive/10 text-destructive";
  } else if (notYet) {
    label = "Not yet valid";
    className = "border-destructive/30 bg-destructive/10 text-destructive";
  } else {
    label = "Active";
    className = "border-success/30 bg-success/10 text-success";
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        className,
      )}
    >
      {label}
    </span>
  );
}

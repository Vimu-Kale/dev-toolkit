// Self-host the Monaco editor: copy its AMD build into public/ so it (and its
// language workers) load from the SAME origin at runtime — never a CDN. This
// keeps the no-external-assets / connect-src 'none' guarantee intact. The
// folder is gitignored and regenerated on each dev/build (idempotent).
import { cp, mkdir, access } from "node:fs/promises";
import { join } from "node:path";

const src = join(process.cwd(), "node_modules/monaco-editor/min/vs");
const dst = join(process.cwd(), "public/monaco/vs");

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

if (await exists(join(dst, "loader.js"))) {
  console.log("✓ Monaco assets already in public/monaco/vs");
} else if (!(await exists(src))) {
  console.error("✗ monaco-editor not installed (node_modules/monaco-editor/min/vs missing)");
  process.exit(1);
} else {
  await mkdir(dst, { recursive: true });
  await cp(src, dst, { recursive: true });
  console.log("✓ Copied Monaco assets → public/monaco/vs");
}

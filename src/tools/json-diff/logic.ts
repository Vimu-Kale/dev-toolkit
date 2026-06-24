export type DiffKind = "added" | "removed" | "changed";

export interface DiffEntry {
  path: string;
  kind: DiffKind;
  left?: unknown;
  right?: unknown;
}

function isContainer(v: unknown): v is Record<string, unknown> | unknown[] {
  return v !== null && typeof v === "object";
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!isContainer(a) || !isContainer(b)) return false;
  const aArr = Array.isArray(a);
  if (aArr !== Array.isArray(b)) return false;
  const ak = Object.keys(a);
  const bk = Object.keys(b);
  if (ak.length !== bk.length) return false;
  return ak.every((k) => deepEqual((a as any)[k], (b as any)[k]));
}

function joinPath(path: string, key: string, parentIsArray: boolean): string {
  return parentIsArray ? `${path}[${key}]` : `${path}.${key}`;
}

function walk(
  left: unknown,
  right: unknown,
  hasLeft: boolean,
  hasRight: boolean,
  path: string,
  out: DiffEntry[],
) {
  if (!hasLeft && hasRight) return void out.push({ path, kind: "added", right });
  if (hasLeft && !hasRight) return void out.push({ path, kind: "removed", left });
  if (deepEqual(left, right)) return;

  const bothContainers =
    isContainer(left) && isContainer(right) && Array.isArray(left) === Array.isArray(right);

  if (!bothContainers) {
    out.push({ path, kind: "changed", left, right });
    return;
  }

  const parentIsArray = Array.isArray(left);
  const keys = new Set<string>([
    ...Object.keys(left as object),
    ...Object.keys(right as object),
  ]);
  // Sort keys so output is deterministic & order-independent.
  for (const key of [...keys].sort((a, b) =>
    parentIsArray ? Number(a) - Number(b) : a.localeCompare(b),
  )) {
    walk(
      (left as any)[key],
      (right as any)[key],
      key in (left as object),
      key in (right as object),
      joinPath(path, key, parentIsArray),
      out,
    );
  }
}

/** Order-independent structural diff. Returns leaf-level change entries. */
export function diffJson(left: unknown, right: unknown): DiffEntry[] {
  const out: DiffEntry[] = [];
  walk(left, right, true, true, "$", out);
  return out;
}

export function summarize(entries: DiffEntry[]) {
  return {
    added: entries.filter((e) => e.kind === "added").length,
    removed: entries.filter((e) => e.kind === "removed").length,
    changed: entries.filter((e) => e.kind === "changed").length,
  };
}

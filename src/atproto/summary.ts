import type { BlobInfo } from "./types.js";

function str(v: unknown): string | null {
  return typeof v === "string" ? v : null;
}

function get(obj: unknown, key: string): unknown {
  return obj && typeof obj === "object"
    ? (obj as Record<string, unknown>)[key]
    : undefined;
}

/**
 * Produce a compact, human-readable one-line summary of a record, tuned per
 * known collection type and falling back to something reasonable otherwise.
 */
export function summarizeRecord(value: Record<string, unknown>): string {
  const type = str(value["$type"]) ?? "";
  const truncate = (s: string, n = 80) =>
    s.length > n ? s.slice(0, n - 1) + "…" : s;
  const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

  switch (type) {
    case "app.bsky.feed.post": {
      const text = str(value["text"]);
      if (text && text.length > 0) return truncate(oneLine(text));
      if (get(value, "embed")) return "[post with embed, no text]";
      return "[empty post]";
    }
    case "app.bsky.feed.like":
    case "app.bsky.feed.repost": {
      const subjectUri = str(get(get(value, "subject"), "uri"));
      return subjectUri ? `→ ${subjectUri}` : "[no subject]";
    }
    case "app.bsky.graph.follow":
    case "app.bsky.graph.block": {
      const subject = str(value["subject"]);
      return subject ? `→ ${subject}` : "[no subject]";
    }
    case "app.bsky.actor.profile": {
      const name = str(value["displayName"]);
      const desc = str(value["description"]);
      return oneLine([name, desc].filter(Boolean).join(" — ")) || "[profile]";
    }
    case "app.bsky.graph.listitem": {
      return `${str(value["subject"]) ?? "?"} in ${str(value["list"]) ?? "?"}`;
    }
  }

  // Generic fallback: prefer a name/text/title-like field, else the timestamp.
  for (const key of ["text", "name", "title", "displayName", "subject"]) {
    const v = value[key];
    if (typeof v === "string" && v.length > 0) return truncate(oneLine(v));
  }
  const created = str(value["createdAt"]);
  return created ? created : type || "[record]";
}

/** Flatten a record's string content into one searchable lowercase blob. */
export function searchableText(record: {
  rkey: string;
  value: Record<string, unknown>;
}): string {
  const parts: string[] = [record.rkey];
  const walk = (v: unknown) => {
    if (typeof v === "string") parts.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object")
      Object.values(v as Record<string, unknown>).forEach(walk);
  };
  walk(record.value);
  return parts.join(" ").toLowerCase();
}

/** Recursively find blob references anywhere inside a record value. */
export function findBlobs(value: unknown): BlobInfo[] {
  const found: BlobInfo[] = [];

  const walk = (node: unknown, path: string) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach((item, i) => walk(item, `${path}[${i}]`));
      return;
    }
    const obj = node as Record<string, unknown>;
    if (obj["$type"] === "blob") {
      const ref = obj["ref"];
      // Lexicon JSON: { $type: 'blob', ref: { $link: 'bafk...' }, mimeType, size }
      const cid =
        str(get(ref, "$link")) ??
        (typeof ref === "string" ? ref : null) ??
        str(obj["cid"]);
      found.push({
        cid: cid ?? "(unknown)",
        mimeType: str(obj["mimeType"]) ?? "application/octet-stream",
        size: typeof obj["size"] === "number" ? (obj["size"] as number) : null,
        path: path || "$",
      });
      return;
    }
    for (const [k, v] of Object.entries(obj)) {
      walk(v, path ? `${path}.${k}` : k);
    }
  };

  walk(value, "");
  return found;
}

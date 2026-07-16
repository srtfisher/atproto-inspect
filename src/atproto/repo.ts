import { AtpAgent } from "@atproto/api";
import type { RecordPage, RecordRef, RepoDescription } from "./types.js";

export class RepoError extends Error {}

const agentCache = new Map<string, AtpAgent>();

function agentFor(pds: string): AtpAgent {
  let agent = agentCache.get(pds);
  if (!agent) {
    agent = new AtpAgent({ service: pds });
    agentCache.set(pds, agent);
  }
  return agent;
}

function rkeyFromUri(uri: string): string {
  const parts = uri.split("/");
  return parts[parts.length - 1] ?? uri;
}

function wrap<T>(promise: Promise<T>, context: string): Promise<T> {
  return promise.catch((err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);
    throw new RepoError(`${context}: ${message}`);
  });
}

export async function describeRepo(
  pds: string,
  did: string,
): Promise<RepoDescription> {
  const res = await wrap(
    agentFor(pds).com.atproto.repo.describeRepo({ repo: did }),
    "Failed to describe repo",
  );
  const data = res.data;
  return {
    did: data.did,
    handle: data.handle,
    handleIsCorrect: data.handleIsCorrect ?? false,
    collections: [...data.collections].sort(),
    didDoc: data.didDoc ?? null,
  };
}

export async function listRecords(
  pds: string,
  did: string,
  collection: string,
  cursor?: string,
  limit = 100,
): Promise<RecordPage> {
  const res = await wrap(
    agentFor(pds).com.atproto.repo.listRecords({
      repo: did,
      collection,
      limit,
      cursor,
    }),
    `Failed to list records for ${collection}`,
  );
  const records: RecordRef[] = res.data.records.map((r) => ({
    uri: r.uri,
    cid: r.cid,
    rkey: rkeyFromUri(r.uri),
    value: r.value as Record<string, unknown>,
  }));
  return { records, cursor: res.data.cursor };
}

/** Fetch every record in a collection, following the cursor until exhausted. */
export async function listAllRecords(
  pds: string,
  did: string,
  collection: string,
  onProgress?: (count: number) => void,
): Promise<RecordRef[]> {
  const all: RecordRef[] = [];
  let cursor: string | undefined;
  do {
    const page = await listRecords(pds, did, collection, cursor);
    all.push(...page.records);
    cursor = page.cursor && page.records.length > 0 ? page.cursor : undefined;
    onProgress?.(all.length);
  } while (cursor);
  return all;
}

export async function getRecord(
  pds: string,
  did: string,
  collection: string,
  rkey: string,
): Promise<RecordRef> {
  const res = await wrap(
    agentFor(pds).com.atproto.repo.getRecord({ repo: did, collection, rkey }),
    `Failed to get record ${collection}/${rkey}`,
  );
  return {
    uri: res.data.uri,
    cid: res.data.cid ?? "",
    rkey,
    value: res.data.value as Record<string, unknown>,
  };
}

export interface FetchedBlob {
  bytes: Uint8Array;
  mimeType: string;
  size: number;
}

/** Construct the public getBlob URL for a CID on a given PDS. */
export function blobUrl(pds: string, did: string, cid: string): string {
  const base = pds.replace(/\/$/, "");
  return `${base}/xrpc/com.atproto.sync.getBlob?did=${encodeURIComponent(
    did,
  )}&cid=${encodeURIComponent(cid)}`;
}

export async function getBlob(
  pds: string,
  did: string,
  cid: string,
): Promise<FetchedBlob> {
  const res = await wrap(
    fetch(blobUrl(pds, did, cid)),
    `Failed to fetch blob ${cid}`,
  );
  if (!res.ok) {
    throw new RepoError(`Failed to fetch blob ${cid}: HTTP ${res.status}`);
  }
  const buf = new Uint8Array(await res.arrayBuffer());
  return {
    bytes: buf,
    mimeType: res.headers.get("content-type") ?? "application/octet-stream",
    size: buf.byteLength,
  };
}

import { IdResolver, getPds, getHandle } from "@atproto/identity";
import { describeRepo } from "./repo.js";
import type { Identity } from "./types.js";

const idResolver = new IdResolver();

export class IdentityError extends Error {}

function normalizeHandle(input: string): string {
  return input
    .trim()
    .replace(/^@/, "")
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "")
    .toLowerCase();
}

function isDid(input: string): boolean {
  return input.trim().toLowerCase().startsWith("did:");
}

/** Accept a bare host (pds.example.dev) or a full URL and return a clean origin. */
export function normalizePds(input: string): string {
  const trimmed = input.trim().replace(/\/+$/, "");
  const withScheme = /^https?:\/\//.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    return new URL(withScheme).origin;
  } catch {
    throw new IdentityError(`Invalid PDS URL: "${input}"`);
  }
}

/**
 * Resolve a handle or DID into a full identity: DID, PDS endpoint, DID document,
 * and a bi-directional handle verification flag.
 *
 * @param input     A handle (srtfisher.bsky.social) or a DID (did:plc:...).
 * @param pdsOverride  Optional PDS URL to bypass discovery from the DID document.
 */
export async function resolveIdentity(
  input: string,
  pdsOverride?: string,
): Promise<Identity> {
  const raw = input.trim();
  if (!raw) throw new IdentityError("No handle or DID provided.");

  // Fast path: an explicit PDS is authoritative for the repos it hosts, so ask
  // it directly and skip public identity resolution (plc.directory / DNS). This
  // is what lets a self-hosted PDS + DID work even when the DID isn't published
  // to the public directory.
  if (pdsOverride) {
    const pds = normalizePds(pdsOverride);
    const desc = await describeRepo(pds, raw).catch((err: unknown) => {
      const message = err instanceof Error ? err.message : String(err);
      throw new IdentityError(
        `Could not read repo for "${raw}" on ${pds}: ${message}`,
      );
    });
    return {
      input: raw,
      handle: desc.handle || null,
      did: desc.did,
      pds,
      didDoc: desc.didDoc,
      handleVerified: desc.handleIsCorrect,
    };
  }

  let did: string;
  let declaredHandle: string | null;

  if (isDid(raw)) {
    did = raw;
  } else {
    const handle = normalizeHandle(raw);
    const resolved = await idResolver.handle.resolve(handle).catch(() => null);
    if (!resolved) {
      throw new IdentityError(
        `Could not resolve handle "${handle}" to a DID. Check the handle is correct and reachable.`,
      );
    }
    did = resolved;
  }

  const didDoc = await idResolver.did.resolve(did).catch(() => null);
  if (!didDoc) {
    throw new IdentityError(`Could not resolve DID document for "${did}".`);
  }

  declaredHandle = getHandle(didDoc) ?? null;

  const pds = getPds(didDoc) ?? null;
  if (!pds) {
    throw new IdentityError(
      `No PDS endpoint found in the DID document for "${did}". Pass --pds to override.`,
    );
  }

  // Bi-directional verification: the DID doc declares a handle, and that handle
  // must resolve back to this same DID.
  let handleVerified = false;
  if (declaredHandle) {
    const back = await idResolver.handle
      .resolve(normalizeHandle(declaredHandle))
      .catch(() => null);
    handleVerified = back === did;
  }

  return {
    input: raw,
    handle: declaredHandle,
    did,
    pds,
    didDoc,
    handleVerified,
  };
}

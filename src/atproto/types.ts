export interface Identity {
  /** The input as given by the user (handle or DID). */
  input: string;
  /** Resolved handle, or null if only a DID was provided and reverse-lookup failed. */
  handle: string | null;
  did: string;
  /** PDS service endpoint, e.g. https://morel.us-east.host.bsky.network */
  pds: string;
  /** Full DID document as returned by the resolver. */
  didDoc: unknown;
  /** Whether the handle in the DID doc matches the resolved handle (bi-directional check). */
  handleVerified: boolean;
}

export interface RepoDescription {
  did: string;
  handle: string;
  handleIsCorrect: boolean;
  collections: string[];
  didDoc: unknown;
}

export interface RecordRef {
  uri: string;
  cid: string;
  /** The record key parsed from the uri (last path segment). */
  rkey: string;
  value: Record<string, unknown>;
}

export interface RecordPage {
  records: RecordRef[];
  cursor?: string;
}

export interface BlobInfo {
  cid: string;
  mimeType: string;
  /** Size in bytes if known. */
  size: number | null;
  /** Where the blob is referenced from (the field path within the record). */
  path: string;
}

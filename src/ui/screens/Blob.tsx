import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import { useApp } from "../context.js";
import { theme } from "../theme.js";
import type { BlobInfo, RecordRef } from "../../atproto/types.js";
import { blobUrl, getBlob } from "../../atproto/repo.js";
import { copyToClipboard, saveBytes } from "../../lib/clipboard.js";
import { KeyHints } from "../components/KeyHints.js";

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "application/json": "json",
};

function extFor(mime: string): string {
  return EXT[mime] ?? mime.split("/")[1] ?? "bin";
}

function humanSize(bytes: number | null): string {
  if (bytes == null) return "unknown";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function BlobScreen({
  record,
  blob,
}: {
  record: RecordRef;
  blob: BlobInfo;
}): React.ReactElement {
  const { identity, setKeyGuard } = useApp();
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const url = blobUrl(identity.pds, identity.did, blob.cid);

  const flash = (msg: string) => {
    setStatus(msg);
    setKeyGuard(true);
    setTimeout(() => {
      setStatus(null);
      setKeyGuard(false);
    }, 2000);
  };

  useInput((input) => {
    if (busy) return;
    if (input === "u") {
      void copyToClipboard(url).then((ok) =>
        flash(ok ? "✓ copied URL" : "✗ clipboard unavailable"),
      );
    } else if (input === "s") {
      setBusy(true);
      setKeyGuard(true);
      const name = `${record.rkey}-${blob.cid.slice(0, 12)}.${extFor(blob.mimeType)}`;
      void getBlob(identity.pds, identity.did, blob.cid)
        .then((b) => saveBytes(name, b.bytes))
        .then((p) => {
          setBusy(false);
          flash(`✓ saved ${p}`);
        })
        .catch((e: unknown) => {
          setBusy(false);
          flash(`✗ ${e instanceof Error ? e.message : "download failed"}`);
        });
    }
  });

  const Field = ({ label, value }: { label: string; value: string }) => (
    <Box>
      <Box width={10}>
        <Text color={theme.muted}>{label}</Text>
      </Box>
      <Text>{value}</Text>
    </Box>
  );

  return (
    <Box flexDirection="column" flexGrow={1}>
      <Box
        flexDirection="column"
        margin={1}
        paddingX={1}
        borderStyle="round"
        borderColor={theme.accentAlt}
      >
        <Field label="CID" value={blob.cid} />
        <Field label="Type" value={blob.mimeType} />
        <Field label="Size" value={humanSize(blob.size)} />
        <Field label="Field" value={blob.path} />
        <Box marginTop={1} flexDirection="column">
          <Text color={theme.muted}>URL</Text>
          <Text color={theme.accent} wrap="truncate-middle">
            {url}
          </Text>
        </Box>
      </Box>

      <Box flexGrow={1} />
      <KeyHints
        hints={[
          { key: "s", label: busy ? "downloading…" : "save to disk" },
          { key: "u", label: "copy URL" },
          { key: "esc", label: "back" },
        ]}
        status={status ?? undefined}
      />
    </Box>
  );
}

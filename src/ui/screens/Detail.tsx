import React, { useMemo, useState } from "react";
import { Box, Text, useInput } from "ink";
import { useApp } from "../context.js";
import { theme } from "../theme.js";
import { useTerminalSize } from "../useTerminalSize.js";
import type { RecordRef } from "../../atproto/types.js";
import { findBlobs } from "../../atproto/summary.js";
import { JsonLine, jsonToLines } from "../../lib/json.js";
import { KeyHints } from "../components/KeyHints.js";
import { copyToClipboard, saveToFile } from "../../lib/clipboard.js";

export function DetailScreen({
  collection,
  record,
}: {
  collection: string;
  record: RecordRef;
}): React.ReactElement {
  const { nav, setKeyGuard } = useApp();
  const { rows } = useTerminalSize();

  const lines = useMemo(() => jsonToLines(record.value), [record.value]);
  const blobs = useMemo(() => findBlobs(record.value), [record.value]);

  const [scroll, setScroll] = useState(0);
  const [blobMode, setBlobMode] = useState(false);
  const [blobIndex, setBlobIndex] = useState(0);
  const [status, setStatus] = useState<string | null>(null);

  const flash = (msg: string) => {
    setStatus(msg);
    setKeyGuard(true);
    setTimeout(() => {
      setStatus(null);
      setKeyGuard(false);
    }, 1800);
  };

  const viewHeight = Math.max(3, rows - 9);
  const maxScroll = Math.max(0, lines.length - viewHeight);

  useInput((input, key) => {
    if (blobMode) {
      if (key.upArrow || input === "k")
        setBlobIndex((i) => Math.max(0, i - 1));
      else if (key.downArrow || input === "j")
        setBlobIndex((i) => Math.min(blobs.length - 1, i + 1));
      else if (key.return) {
        const blob = blobs[blobIndex];
        if (blob) nav.push({ kind: "blob", collection, record, blob });
      } else if (input === "b") setBlobMode(false);
      return;
    }

    if (key.upArrow || input === "k") setScroll((s) => Math.max(0, s - 1));
    else if (key.downArrow || input === "j")
      setScroll((s) => Math.min(maxScroll, s + 1));
    else if (key.pageUp)
      setScroll((s) => Math.max(0, s - viewHeight));
    else if (key.pageDown)
      setScroll((s) => Math.min(maxScroll, s + viewHeight));
    else if (input === "g") setScroll(0);
    else if (input === "G") setScroll(maxScroll);
    else if (input === "b" && blobs.length > 0) {
      setBlobMode(true);
      setBlobIndex(0);
    } else if (input === "y") {
      void copyToClipboard(JSON.stringify(record.value, null, 2)).then((ok) =>
        flash(ok ? "✓ copied JSON" : "✗ clipboard unavailable"),
      );
    } else if (input === "s") {
      const name = `${collection}-${record.rkey}.json`;
      void saveToFile(name, JSON.stringify(record.value, null, 2))
        .then((p) => flash(`✓ saved ${p}`))
        .catch(() => flash("✗ save failed"));
    }
  });

  const visible = lines.slice(scroll, scroll + viewHeight);

  return (
    <Box flexDirection="column" flexGrow={1}>
      <Box flexDirection="column" paddingX={1} paddingTop={1}>
        <Text color={theme.muted} wrap="truncate-start">
          {record.uri}
        </Text>
        <Text color={theme.muted} wrap="truncate">
          cid {record.cid}
        </Text>
      </Box>

      <Box
        flexDirection="column"
        marginTop={1}
        marginX={1}
        paddingX={1}
        borderStyle="round"
        borderColor={theme.muted}
      >
        {visible.map((line, i) => (
          <JsonLine key={scroll + i} line={line} />
        ))}
        {lines.length > viewHeight ? (
          <Text color={theme.muted}>
            {" "}
            lines {scroll + 1}–{Math.min(lines.length, scroll + viewHeight)} of{" "}
            {lines.length}
          </Text>
        ) : null}
      </Box>

      {blobs.length > 0 ? (
        <Box flexDirection="column" marginX={1} marginTop={1}>
          <Text color={theme.accentAlt}>
            {blobs.length} blob{blobs.length === 1 ? "" : "s"}
            {blobMode ? " — ↑↓ select, ↵ inspect, b close" : " — press b to inspect"}
          </Text>
          {blobMode
            ? blobs.map((blob, i) => (
                <Box key={i}>
                  <Text color={i === blobIndex ? theme.accent : undefined}>
                    {i === blobIndex ? "❯ " : "  "}
                    {blob.mimeType} · {blob.path} · {blob.cid.slice(0, 24)}…
                  </Text>
                </Box>
              ))
            : null}
        </Box>
      ) : null}

      <Box flexGrow={1} />
      <KeyHints
        hints={[
          { key: "↑↓", label: "scroll" },
          { key: "g/G", label: "top/bottom" },
          { key: "y", label: "copy" },
          { key: "s", label: "save" },
          ...(blobs.length > 0 ? [{ key: "b", label: "blobs" }] : []),
          { key: "esc", label: "back" },
        ]}
        status={status ?? undefined}
      />
    </Box>
  );
}

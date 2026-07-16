import React, { useEffect, useMemo, useState } from "react";
import { Box, Text, useInput } from "ink";
import TextInput from "ink-text-input";
import { useApp } from "../context.js";
import { theme } from "../theme.js";
import { useTerminalSize } from "../useTerminalSize.js";
import { listRecords } from "../../atproto/repo.js";
import { searchableText, summarizeRecord } from "../../atproto/summary.js";
import type { RecordRef } from "../../atproto/types.js";
import { ErrorPanel } from "../components/ErrorPanel.js";
import { KeyHints } from "../components/KeyHints.js";
import { ScrollList } from "../components/ScrollList.js";

export function RecordsScreen({
  collection,
}: {
  collection: string;
}): React.ReactElement {
  const { identity, nav, setKeyGuard } = useApp();
  const { rows } = useTerminalSize();

  const [records, setRecords] = useState<RecordRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [selected, setSelected] = useState(0);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    setRecords([]);
    setLoading(true);
    setDone(false);
    setError(null);
    setSelected(0);
    (async () => {
      let cursor: string | undefined;
      try {
        do {
          const page = await listRecords(
            identity.pds,
            identity.did,
            collection,
            cursor,
          );
          if (cancelled) return;
          setRecords((prev) => [...prev, ...page.records]);
          cursor =
            page.cursor && page.records.length > 0 ? page.cursor : undefined;
        } while (cursor);
        if (!cancelled) setDone(true);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [identity.pds, identity.did, collection, reloadNonce]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) => searchableText(r).includes(q));
  }, [records, query]);

  // Keep the selection in range as the filtered set changes.
  useEffect(() => {
    setSelected((s) => Math.min(s, Math.max(0, filtered.length - 1)));
  }, [filtered.length]);

  useInput(
    (input, key) => {
      if (searching) return; // TextInput owns keys in search mode
      if (error) {
        if (input === "r") setReloadNonce((n) => n + 1);
        return;
      }
      if (input === "/") {
        setSearching(true);
        setKeyGuard(true);
        return;
      }
      if (filtered.length === 0) return;
      if (key.upArrow || input === "k") setSelected((s) => Math.max(0, s - 1));
      else if (key.downArrow || input === "j")
        setSelected((s) => Math.min(filtered.length - 1, s + 1));
      else if (key.return) {
        const record = filtered[selected];
        if (record) nav.push({ kind: "detail", collection, record });
      }
    },
    { isActive: !searching },
  );

  // In search mode, Esc cancels and clears the filter (App's global back is guarded).
  useInput(
    (_input, key) => {
      if (key.escape) {
        setSearching(false);
        setKeyGuard(false);
        setQuery("");
      }
    },
    { isActive: searching },
  );

  if (error && records.length === 0)
    return (
      <Box padding={1}>
        <ErrorPanel message={error} hint="Press r to retry, Esc to go back." />
      </Box>
    );

  const listHeight = Math.max(3, rows - 7);
  const rkeyWidth = 15;

  return (
    <Box flexDirection="column" flexGrow={1}>
      <Box paddingX={1} paddingTop={1} justifyContent="space-between">
        <Text color={theme.muted}>
          {filtered.length}
          {query ? ` of ${records.length}` : ""} record
          {records.length === 1 ? "" : "s"}
          {loading ? " (loading…)" : done ? "" : ""}
        </Text>
        {query && !searching ? (
          <Text color={theme.accentAlt}>filter: {query}</Text>
        ) : null}
      </Box>

      {searching ? (
        <Box paddingX={1}>
          <Text color={theme.accentAlt}>/ </Text>
          <TextInput
            value={query}
            onChange={setQuery}
            placeholder="filter by text, rkey, date…"
            onSubmit={() => {
              setSearching(false);
              setKeyGuard(false);
            }}
          />
        </Box>
      ) : null}

      <Box flexDirection="column" paddingX={1} paddingTop={1} flexGrow={1}>
        <ScrollList
          items={filtered}
          selectedIndex={selected}
          height={listHeight}
          emptyText={
            loading ? "Loading records…" : query ? "No matches." : "No records."
          }
          renderItem={(record, isSelected) => (
            <Box>
              <Box width={rkeyWidth}>
                <Text color={isSelected ? theme.accent : theme.muted}>
                  {record.rkey.length > rkeyWidth - 1
                    ? record.rkey.slice(0, rkeyWidth - 2) + "…"
                    : record.rkey}
                </Text>
              </Box>
              <Text color={isSelected ? undefined : theme.muted} wrap="truncate">
                {summarizeRecord(record.value)}
              </Text>
            </Box>
          )}
        />
      </Box>

      <KeyHints
        hints={
          searching
            ? [
                { key: "↵", label: "apply filter" },
                { key: "type", label: "to filter" },
              ]
            : [
                { key: "↑↓", label: "move" },
                { key: "↵", label: "open" },
                { key: "/", label: "search" },
                { key: "esc", label: "back" },
                { key: "q", label: "quit" },
              ]
        }
      />
    </Box>
  );
}

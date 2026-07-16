import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import { useApp } from "../context.js";
import { theme } from "../theme.js";
import { useAsync } from "../useAsync.js";
import { useTerminalSize } from "../useTerminalSize.js";
import { describeRepo } from "../../atproto/repo.js";
import { Loading } from "../components/Loading.js";
import { ErrorPanel } from "../components/ErrorPanel.js";
import { KeyHints } from "../components/KeyHints.js";
import { ScrollList } from "../components/ScrollList.js";

export function CollectionsScreen(): React.ReactElement {
  const { identity, nav } = useApp();
  const { rows } = useTerminalSize();
  const [selected, setSelected] = useState(0);
  const repo = useAsync(
    () => describeRepo(identity.pds, identity.did),
    [identity.pds, identity.did],
  );

  const collections = repo.data?.collections ?? [];

  useInput((input, key) => {
    if (repo.loading || repo.error) {
      if (input === "r") repo.reload();
      return;
    }
    if (collections.length === 0) return;
    if (key.upArrow || input === "k")
      setSelected((s) => Math.max(0, s - 1));
    else if (key.downArrow || input === "j")
      setSelected((s) => Math.min(collections.length - 1, s + 1));
    else if (key.return) {
      const collection = collections[selected];
      if (collection) nav.push({ kind: "records", collection });
    }
  });

  if (repo.loading) return <Loading label="Reading repository…" />;
  if (repo.error)
    return (
      <Box flexDirection="column" flexGrow={1}>
        <Box padding={1}>
          <ErrorPanel message={repo.error} hint="Press r to retry, Esc to go back." />
        </Box>
      </Box>
    );

  const listHeight = Math.max(3, rows - 6);

  return (
    <Box flexDirection="column" flexGrow={1}>
      <Box paddingX={1} paddingTop={1}>
        <Text color={theme.muted}>
          {collections.length} collection{collections.length === 1 ? "" : "s"}
        </Text>
      </Box>
      <Box flexDirection="column" paddingX={1} paddingTop={1} flexGrow={1}>
        <ScrollList
          items={collections}
          selectedIndex={selected}
          height={listHeight}
          emptyText="This repository has no collections."
          renderItem={(nsid, isSelected) => (
            <Text color={isSelected ? theme.accent : undefined} bold={isSelected}>
              {nsid}
            </Text>
          )}
        />
      </Box>
      <KeyHints
        hints={[
          { key: "↑↓", label: "move" },
          { key: "↵", label: "open" },
          { key: "esc", label: "back" },
          { key: "q", label: "quit" },
        ]}
      />
    </Box>
  );
}

import React from "react";
import { Box, Text } from "ink";
import { theme } from "../theme.js";

export interface Hint {
  key: string;
  label: string;
}

export function KeyHints({
  hints,
  status,
}: {
  hints: Hint[];
  status?: string;
}): React.ReactElement {
  return (
    <Box paddingX={1} justifyContent="space-between">
      <Box>
        {hints.map((h, i) => (
          <Text key={i}>
            {i > 0 ? <Text color={theme.muted}> · </Text> : null}
            <Text color={theme.key} bold>
              {h.key}
            </Text>
            <Text color={theme.muted}> {h.label}</Text>
          </Text>
        ))}
      </Box>
      {status ? <Text color={theme.ok}>{status}</Text> : null}
    </Box>
  );
}

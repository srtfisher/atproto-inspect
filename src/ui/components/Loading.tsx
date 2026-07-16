import React from "react";
import { Box, Text } from "ink";
import Spinner from "ink-spinner";
import { theme } from "../theme.js";

export function Loading({ label }: { label: string }): React.ReactElement {
  return (
    <Box paddingX={1} paddingY={1}>
      <Text color={theme.accent}>
        <Spinner type="dots" />
      </Text>
      <Text> {label}</Text>
    </Box>
  );
}

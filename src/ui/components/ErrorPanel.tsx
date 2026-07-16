import React from "react";
import { Box, Text } from "ink";
import { theme } from "../theme.js";

export function ErrorPanel({
  message,
  hint,
}: {
  message: string;
  hint?: string;
}): React.ReactElement {
  return (
    <Box
      flexDirection="column"
      paddingX={1}
      paddingY={1}
      borderStyle="round"
      borderColor={theme.error}
    >
      <Text color={theme.error} bold>
        ✗ {message}
      </Text>
      {hint ? <Text color={theme.muted}>{hint}</Text> : null}
    </Box>
  );
}

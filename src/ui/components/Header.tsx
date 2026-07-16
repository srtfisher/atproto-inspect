import React from "react";
import { Box, Text } from "ink";
import { theme } from "../theme.js";
import type { Identity } from "../../atproto/types.js";
import type { Screen } from "../context.js";

function crumbs(screen: Screen, identity: Identity): string[] {
  const who = identity.handle ?? identity.did;
  switch (screen.kind) {
    case "identity":
      return [who];
    case "collections":
      return [who, "collections"];
    case "records":
      return [who, screen.collection];
    case "detail":
      return [who, screen.collection, screen.record.rkey];
    case "blob":
      return [who, screen.collection, screen.record.rkey, "blob"];
  }
}

export function Header({
  screen,
  identity,
}: {
  screen: Screen;
  identity: Identity;
}): React.ReactElement {
  const parts = crumbs(screen, identity);
  return (
    <Box
      justifyContent="space-between"
      paddingX={1}
      borderStyle="round"
      borderColor={theme.accent}
    >
      <Box>
        <Text color={theme.accentAlt} bold>
          atp{" "}
        </Text>
        {parts.map((p, i) => (
          <Text key={i}>
            {i > 0 ? <Text color={theme.muted}> › </Text> : null}
            <Text color={i === parts.length - 1 ? theme.accent : undefined}>
              {p}
            </Text>
          </Text>
        ))}
      </Box>
      <Box>
        {identity.handleVerified ? (
          <Text color={theme.ok}>✓ verified</Text>
        ) : (
          <Text color={theme.warn}>⚠ unverified</Text>
        )}
      </Box>
    </Box>
  );
}

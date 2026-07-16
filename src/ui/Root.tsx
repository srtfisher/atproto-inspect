import React, { useEffect, useState } from "react";
import { Box, Text } from "ink";
import TextInput from "ink-text-input";
import { resolveIdentity } from "../atproto/identity.js";
import type { Identity } from "../atproto/types.js";
import { theme } from "./theme.js";
import { Loading } from "./components/Loading.js";
import { ErrorPanel } from "./components/ErrorPanel.js";
import { App } from "./App.js";

type Phase =
  | { kind: "prompt" }
  | { kind: "resolving"; input: string }
  | { kind: "ready"; identity: Identity }
  | { kind: "error"; message: string };

export function Root({
  initialInput,
  pdsOverride,
}: {
  initialInput?: string;
  pdsOverride?: string;
}): React.ReactElement {
  const [phase, setPhase] = useState<Phase>(
    initialInput
      ? { kind: "resolving", input: initialInput }
      : { kind: "prompt" },
  );
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (phase.kind !== "resolving") return;
    let cancelled = false;
    resolveIdentity(phase.input, pdsOverride)
      .then((identity) => {
        if (!cancelled) setPhase({ kind: "ready", identity });
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setPhase({
            kind: "error",
            message: err instanceof Error ? err.message : String(err),
          });
      });
    return () => {
      cancelled = true;
    };
  }, [phase, pdsOverride]);

  if (phase.kind === "prompt") {
    return (
      <Box flexDirection="column" paddingX={1} paddingY={1}>
        <Text color={theme.accentAlt} bold>
          atp — ATProto record inspector
        </Text>
        <Box marginTop={1}>
          <Text color={theme.accent}>handle or DID › </Text>
          <TextInput
            value={draft}
            onChange={setDraft}
            placeholder="srtfisher.bsky.social"
            onSubmit={(v) => {
              const input = v.trim();
              if (input) setPhase({ kind: "resolving", input });
            }}
          />
        </Box>
      </Box>
    );
  }

  if (phase.kind === "resolving")
    return <Loading label={`Resolving ${phase.input}…`} />;

  if (phase.kind === "error")
    return (
      <Box padding={1}>
        <ErrorPanel
          message={phase.message}
          hint="Press Ctrl-C to exit and try a different handle."
        />
      </Box>
    );

  return <App identity={phase.identity} />;
}

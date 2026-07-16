import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import { useApp } from "../context.js";
import { theme } from "../theme.js";
import { useAsync } from "../useAsync.js";
import { describeRepo } from "../../atproto/repo.js";
import { Loading } from "../components/Loading.js";
import { KeyHints } from "../components/KeyHints.js";
import { JsonLine, jsonToLines } from "../../lib/json.js";

function Field({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}): React.ReactElement {
  return (
    <Box>
      <Box width={14}>
        <Text color={theme.muted}>{label}</Text>
      </Box>
      <Text color={color}>{value}</Text>
    </Box>
  );
}

export function IdentityScreen(): React.ReactElement {
  const { identity, nav } = useApp();
  const [showDoc, setShowDoc] = useState(false);
  const repo = useAsync(
    () => describeRepo(identity.pds, identity.did),
    [identity.pds, identity.did],
  );

  useInput((input, key) => {
    if (key.return) nav.push({ kind: "collections" });
    else if (input === "d") setShowDoc((v) => !v);
  });

  const docLines = showDoc ? jsonToLines(identity.didDoc) : [];

  return (
    <Box flexDirection="column" flexGrow={1}>
      <Box flexDirection="column" paddingX={1} paddingTop={1}>
        <Field label="Handle" value={identity.handle ?? "(none)"} />
        <Field
          label="Verified"
          value={identity.handleVerified ? "yes (bi-directional)" : "no"}
          color={identity.handleVerified ? theme.ok : theme.warn}
        />
        <Field label="DID" value={identity.did} color={theme.accent} />
        <Field label="PDS" value={identity.pds} color={theme.accent} />
        {repo.loading ? (
          <Box>
            <Box width={14}>
              <Text color={theme.muted}>Collections</Text>
            </Box>
            <Text color={theme.muted}>counting…</Text>
          </Box>
        ) : repo.error ? (
          <Field label="Collections" value={`error: ${repo.error}`} color={theme.error} />
        ) : (
          <Field
            label="Collections"
            value={`${repo.data?.collections.length ?? 0}`}
            color={theme.accent}
          />
        )}
      </Box>

      {showDoc ? (
        <Box
          flexDirection="column"
          marginTop={1}
          marginX={1}
          paddingX={1}
          borderStyle="round"
          borderColor={theme.muted}
        >
          <Text color={theme.muted}>DID document</Text>
          {docLines.slice(0, 200).map((line, i) => (
            <JsonLine key={i} line={line} />
          ))}
        </Box>
      ) : null}

      <Box flexGrow={1} />
      <KeyHints
        hints={[
          { key: "↵", label: "browse collections" },
          { key: "d", label: showDoc ? "hide DID doc" : "show DID doc" },
          { key: "q", label: "quit" },
        ]}
      />
    </Box>
  );
}

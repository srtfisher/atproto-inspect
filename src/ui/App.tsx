import React, { useCallback, useRef } from "react";
import { Box, useApp as useInkApp, useInput } from "ink";
import type { Identity } from "../atproto/types.js";
import { AppContext } from "./context.js";
import type { Screen } from "./context.js";
import { useNavStack } from "./useNavStack.js";
import { Header } from "./components/Header.js";
import { IdentityScreen } from "./screens/Identity.js";
import { CollectionsScreen } from "./screens/Collections.js";
import { RecordsScreen } from "./screens/Records.js";
import { DetailScreen } from "./screens/Detail.js";
import { BlobScreen } from "./screens/Blob.js";

function renderScreen(screen: Screen): React.ReactElement {
  switch (screen.kind) {
    case "identity":
      return <IdentityScreen />;
    case "collections":
      return <CollectionsScreen />;
    case "records":
      return <RecordsScreen collection={screen.collection} />;
    case "detail":
      return (
        <DetailScreen collection={screen.collection} record={screen.record} />
      );
    case "blob":
      return <BlobScreen record={screen.record} blob={screen.blob} />;
  }
}

export function App({ identity }: { identity: Identity }): React.ReactElement {
  const { exit } = useInkApp();
  const nav = useNavStack({ kind: "identity" });
  const keyGuard = useRef(false);

  const setKeyGuard = useCallback((guarded: boolean) => {
    keyGuard.current = guarded;
  }, []);

  useInput((input, key) => {
    if (keyGuard.current) return;
    if (key.escape || key.leftArrow) {
      if (nav.depth > 1) nav.pop();
    } else if (input === "q" || (key.ctrl && input === "c")) {
      exit();
    }
  });

  const current = nav.stack[nav.stack.length - 1]!;

  return (
    <AppContext.Provider value={{ identity, nav, exit, setKeyGuard }}>
      <Box flexDirection="column">
        <Header screen={current} identity={identity} />
        {renderScreen(current)}
      </Box>
    </AppContext.Provider>
  );
}

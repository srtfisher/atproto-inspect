import React from "react";
import { describe, expect, it } from "vitest";
import { render } from "ink-testing-library";
import { AppContext } from "../src/ui/context.js";
import type { AppState } from "../src/ui/context.js";
import { DetailScreen } from "../src/ui/screens/Detail.js";
import type { RecordRef } from "../src/atproto/types.js";

function makeState(): AppState {
  return {
    identity: {
      input: "srtfisher.bsky.social",
      handle: "srtfisher.bsky.social",
      did: "did:plc:test",
      pds: "https://pds.example",
      didDoc: {},
      handleVerified: true,
    },
    nav: {
      stack: [{ kind: "identity" }],
      depth: 2,
      push: () => {},
      pop: () => {},
      replace: () => {},
    },
    exit: () => {},
    setKeyGuard: () => {},
  };
}

const record: RecordRef = {
  uri: "at://did:plc:test/app.bsky.actor.profile/self",
  cid: "bafyrei-test",
  rkey: "self",
  value: {
    $type: "app.bsky.actor.profile",
    displayName: "Test Person",
    avatar: {
      $type: "blob",
      ref: { $link: "bafkreiavatar" },
      mimeType: "image/png",
      size: 100,
    },
  },
};

describe("DetailScreen", () => {
  it("renders the record uri, JSON, and detected blobs", () => {
    const { lastFrame } = render(
      <AppContext.Provider value={makeState()}>
        <DetailScreen collection="app.bsky.actor.profile" record={record} />
      </AppContext.Provider>,
    );
    const frame = lastFrame() ?? "";
    expect(frame).toContain("at://did:plc:test/app.bsky.actor.profile/self");
    expect(frame).toContain("displayName");
    expect(frame).toContain("Test Person");
    expect(frame).toContain("1 blob");
    expect(frame).toContain("press b to inspect");
  });
});

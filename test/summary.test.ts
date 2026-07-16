import { describe, expect, it } from "vitest";
import {
  findBlobs,
  searchableText,
  summarizeRecord,
} from "../src/atproto/summary.js";

describe("summarizeRecord", () => {
  it("summarizes a post by its text", () => {
    expect(
      summarizeRecord({ $type: "app.bsky.feed.post", text: "hello world" }),
    ).toBe("hello world");
  });

  it("collapses whitespace and truncates long posts", () => {
    const long = "word ".repeat(40);
    const out = summarizeRecord({ $type: "app.bsky.feed.post", text: long });
    expect(out.length).toBeLessThanOrEqual(80);
    expect(out.endsWith("…")).toBe(true);
  });

  it("marks an empty post", () => {
    expect(summarizeRecord({ $type: "app.bsky.feed.post", text: "" })).toBe(
      "[empty post]",
    );
  });

  it("shows the subject for a follow", () => {
    expect(
      summarizeRecord({
        $type: "app.bsky.graph.follow",
        subject: "did:plc:abc",
      }),
    ).toBe("→ did:plc:abc");
  });

  it("shows the subject uri for a like", () => {
    expect(
      summarizeRecord({
        $type: "app.bsky.feed.like",
        subject: { uri: "at://did:plc:x/app.bsky.feed.post/123" },
      }),
    ).toBe("→ at://did:plc:x/app.bsky.feed.post/123");
  });

  it("falls back to createdAt for unknown types", () => {
    expect(
      summarizeRecord({ $type: "com.example.custom", createdAt: "2026-01-01" }),
    ).toBe("2026-01-01");
  });
});

describe("searchableText", () => {
  it("flattens nested strings and lowercases", () => {
    const text = searchableText({
      rkey: "abc123",
      value: { text: "Hello", nested: { tag: "World" }, arr: ["Foo"] },
    });
    expect(text).toContain("abc123");
    expect(text).toContain("hello");
    expect(text).toContain("world");
    expect(text).toContain("foo");
  });
});

describe("findBlobs", () => {
  it("finds a blob ref and its metadata", () => {
    const blobs = findBlobs({
      avatar: {
        $type: "blob",
        ref: { $link: "bafkreiabc" },
        mimeType: "image/png",
        size: 27957,
      },
    });
    expect(blobs).toHaveLength(1);
    expect(blobs[0]).toMatchObject({
      cid: "bafkreiabc",
      mimeType: "image/png",
      size: 27957,
      path: "avatar",
    });
  });

  it("finds blobs nested inside arrays with correct paths", () => {
    const blobs = findBlobs({
      embed: {
        images: [
          { image: { $type: "blob", ref: { $link: "bafk1" }, mimeType: "image/jpeg" } },
          { image: { $type: "blob", ref: { $link: "bafk2" }, mimeType: "image/jpeg" } },
        ],
      },
    });
    expect(blobs.map((b) => b.cid)).toEqual(["bafk1", "bafk2"]);
    expect(blobs[0]!.path).toBe("embed.images[0].image");
  });

  it("returns nothing when there are no blobs", () => {
    expect(findBlobs({ text: "no blobs here" })).toEqual([]);
  });
});

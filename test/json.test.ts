import { describe, expect, it } from "vitest";
import { tokenizeJsonLine } from "../src/lib/json.js";
import { theme } from "../src/ui/theme.js";

function colorOf(line: string, text: string): string | undefined {
  return tokenizeJsonLine(line).find((s) => s.text === text)?.color;
}

describe("tokenizeJsonLine", () => {
  it("colors an object key distinctly from a string value", () => {
    const line = '  "text": "hello"';
    expect(colorOf(line, '"text"')).toBe(theme.jsonKey);
    expect(colorOf(line, '"hello"')).toBe(theme.jsonString);
  });

  it("colors numbers", () => {
    expect(colorOf('  "size": 27957', "27957")).toBe(theme.jsonNumber);
  });

  it("colors booleans and null", () => {
    expect(colorOf('  "ok": true', "true")).toBe(theme.jsonBoolean);
    expect(colorOf('  "x": null', "null")).toBe(theme.jsonNull);
  });

  it("does not misread a string that merely contains digits as a number", () => {
    const line = '  "cid": "bafk123"';
    expect(colorOf(line, '"bafk123"')).toBe(theme.jsonString);
    expect(tokenizeJsonLine(line).some((s) => s.color === theme.jsonNumber)).toBe(
      false,
    );
  });

  it("reassembles the full line without dropping characters", () => {
    const line = '    "nested": { "a": 1, "b": [true, null] }';
    const joined = tokenizeJsonLine(line)
      .map((s) => s.text)
      .join("");
    expect(joined).toBe(line);
  });
});

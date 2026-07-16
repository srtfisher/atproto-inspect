import React from "react";
import { Text } from "ink";
import { theme } from "../ui/theme.js";

export interface Segment {
  text: string;
  color?: string;
}

/** Tokenize a single line of pretty-printed JSON into colored segments. */
export function tokenizeJsonLine(line: string): Segment[] {
  const segs: Segment[] = [];
  let i = 0;
  let punct = "";

  const flushPunct = () => {
    if (punct) {
      segs.push({ text: punct, color: theme.jsonPunct });
      punct = "";
    }
  };

  while (i < line.length) {
    const ch = line[i]!;

    if (ch === '"') {
      flushPunct();
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === "\\") {
          j += 2;
          continue;
        }
        if (line[j] === '"') {
          j++;
          break;
        }
        j++;
      }
      const token = line.slice(i, j);
      let k = j;
      while (k < line.length && line[k] === " ") k++;
      const isKey = line[k] === ":";
      segs.push({ text: token, color: isKey ? theme.jsonKey : theme.jsonString });
      i = j;
      continue;
    }

    const rest = line.slice(i);
    const numMatch = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(rest);
    const prev = line[i - 1] ?? " ";
    if (numMatch && /[\s:,[]/.test(prev)) {
      flushPunct();
      segs.push({ text: numMatch[0], color: theme.jsonNumber });
      i += numMatch[0].length;
      continue;
    }

    if (rest.startsWith("true") || rest.startsWith("false")) {
      const word = rest.startsWith("true") ? "true" : "false";
      flushPunct();
      segs.push({ text: word, color: theme.jsonBoolean });
      i += word.length;
      continue;
    }
    if (rest.startsWith("null")) {
      flushPunct();
      segs.push({ text: "null", color: theme.jsonNull });
      i += 4;
      continue;
    }

    punct += ch;
    i++;
  }
  flushPunct();
  return segs;
}

/** Pretty-print a value to an array of highlighted lines (as strings kept separately). */
export function jsonToLines(value: unknown): string[] {
  return JSON.stringify(value, null, 2).split("\n");
}

export function JsonLine({ line }: { line: string }): React.ReactElement {
  const segs = tokenizeJsonLine(line);
  return (
    <Text>
      {segs.map((s, idx) => (
        <Text key={idx} color={s.color}>
          {s.text}
        </Text>
      ))}
    </Text>
  );
}

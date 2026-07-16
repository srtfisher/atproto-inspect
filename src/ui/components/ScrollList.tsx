import React from "react";
import { Box, Text } from "ink";
import { theme } from "../theme.js";

interface ScrollListProps<T> {
  items: T[];
  selectedIndex: number;
  height: number;
  renderItem: (item: T, selected: boolean, index: number) => React.ReactNode;
  emptyText?: string;
}

/** Compute the window start so the selected row stays visible. */
function windowStart(selected: number, total: number, height: number): number {
  if (total <= height) return 0;
  const half = Math.floor(height / 2);
  let start = selected - half;
  if (start < 0) start = 0;
  if (start + height > total) start = total - height;
  return start;
}

export function ScrollList<T>({
  items,
  selectedIndex,
  height,
  renderItem,
  emptyText = "Nothing here.",
}: ScrollListProps<T>): React.ReactElement {
  if (items.length === 0) {
    return (
      <Box paddingX={1}>
        <Text color={theme.muted}>{emptyText}</Text>
      </Box>
    );
  }

  const rows = Math.max(1, height);
  const start = windowStart(selectedIndex, items.length, rows);
  const end = Math.min(items.length, start + rows);
  const visible = items.slice(start, end);

  return (
    <Box flexDirection="column">
      {visible.map((item, i) => {
        const index = start + i;
        const selected = index === selectedIndex;
        return (
          <Box key={index}>
            <Text color={selected ? theme.accent : undefined}>
              {selected ? "❯ " : "  "}
            </Text>
            {renderItem(item, selected, index)}
          </Box>
        );
      })}
      {items.length > rows ? (
        <Text color={theme.muted}>
          {"  "}
          {start + 1}–{end} of {items.length}
        </Text>
      ) : null}
    </Box>
  );
}

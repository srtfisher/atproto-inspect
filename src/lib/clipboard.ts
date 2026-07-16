import { spawn } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { platform } from "node:process";

/** Copy text to the system clipboard. Returns true on success. */
export function copyToClipboard(text: string): Promise<boolean> {
  const cmd =
    platform === "darwin"
      ? "pbcopy"
      : platform === "win32"
        ? "clip"
        : "xclip";
  const args = platform === "linux" ? ["-selection", "clipboard"] : [];

  return new Promise((resolve) => {
    try {
      const proc = spawn(cmd, args, { stdio: ["pipe", "ignore", "ignore"] });
      proc.on("error", () => resolve(false));
      proc.on("close", (code) => resolve(code === 0));
      proc.stdin.write(text);
      proc.stdin.end();
    } catch {
      resolve(false);
    }
  });
}

/** Write text to a file in the current working directory. Returns the path. */
export async function saveToFile(
  filename: string,
  content: string,
): Promise<string> {
  await writeFile(filename, content, "utf8");
  return filename;
}

export async function saveBytes(
  filename: string,
  bytes: Uint8Array,
): Promise<string> {
  await writeFile(filename, bytes);
  return filename;
}

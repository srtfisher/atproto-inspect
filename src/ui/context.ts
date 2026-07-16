import { createContext, useContext } from "react";
import type { Identity, RecordRef, BlobInfo } from "../atproto/types.js";

export type Screen =
  | { kind: "identity" }
  | { kind: "collections" }
  | { kind: "records"; collection: string }
  | { kind: "detail"; collection: string; record: RecordRef }
  | { kind: "blob"; collection: string; record: RecordRef; blob: BlobInfo };

export interface Nav {
  stack: Screen[];
  depth: number;
  push: (screen: Screen) => void;
  pop: () => void;
  replace: (screen: Screen) => void;
}

export interface AppState {
  identity: Identity;
  nav: Nav;
  exit: () => void;
  /** When true, global key handling (back/quit) is suspended for text entry. */
  setKeyGuard: (guarded: boolean) => void;
}

export const AppContext = createContext<AppState | null>(null);

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("AppContext used outside provider");
  return ctx;
}

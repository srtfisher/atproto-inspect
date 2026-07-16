# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-07-16

Initial release: an interactive terminal inspector for debugging ATProto /
Bluesky repositories.

### Added

- Interactive TUI (Ink) with stack-based drill-down: **Identity → Collections →
  Records → Record → Blob**, with a breadcrumb header and `esc`/`←` to go back.
- Identity resolution from a handle or DID: handle → DID → PDS discovery with a
  bi-directional handle-verification badge, plus an expandable DID document (`d`).
- Collection browsing via `com.atproto.repo.describeRepo`.
- Record browsing with incremental (paged) loading so records appear as they
  fetch, per-type one-line summaries, and live search/filter (`/`).
- Record detail view with syntax-highlighted, scrollable JSON; copy to clipboard
  (`y`), save to file (`s`), and top/bottom jumps (`g`/`G`).
- Blob inspection (`b`): detects blob references in a record, shows CID / type /
  size, and downloads bytes or copies the `getBlob` URL.
- Explicit `--pds` override (bare host or full URL). When set, the PDS is queried
  directly and public identity resolution is skipped — so a self-hosted PDS + DID
  works even when the DID isn't published to the public PLC directory.
- Non-interactive modes for scripting: `--json` (identity + collections) and
  `--dump <collection>` (all records of a collection as JSON).
- `atp` global command, `--help`, and `--version`.

[0.1.0]: https://github.com/srtfisher/atproto-inspect/releases/tag/v0.1.0

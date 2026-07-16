import React from "react";
import { render } from "ink";
import { resolveIdentity } from "./atproto/identity.js";
import { describeRepo, listAllRecords } from "./atproto/repo.js";
import { Root } from "./ui/Root.js";
import pkg from "../package.json" with { type: "json" };

interface Args {
  target?: string;
  pds?: string;
  json: boolean;
  dump?: string;
  help: boolean;
  version: boolean;
}

function parseArgs(argv: string[]): Args {
  const args: Args = { json: false, help: false, version: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    switch (a) {
      case "-h":
      case "--help":
        args.help = true;
        break;
      case "-v":
      case "--version":
        args.version = true;
        break;
      case "--json":
        args.json = true;
        break;
      case "--pds":
        args.pds = argv[++i];
        break;
      case "--dump":
        args.dump = argv[++i];
        args.json = true;
        break;
      default:
        if (a.startsWith("--pds=")) args.pds = a.slice(6);
        else if (a.startsWith("--dump=")) {
          args.dump = a.slice(7);
          args.json = true;
        } else if (!a.startsWith("-") && !args.target) args.target = a;
    }
  }
  return args;
}

const HELP = `atp — interactive ATProto (Bluesky) record inspector

USAGE
  atp [handle-or-did] [options]

ARGUMENTS
  handle-or-did        e.g. srtfisher.bsky.social or did:plc:xxxx
                       (omit to be prompted interactively)

OPTIONS
  --pds <url>          override PDS discovery with an explicit endpoint
  --json               non-interactive: print identity + collections as JSON
  --dump <collection>  non-interactive: print all records of a collection as JSON
  -v, --version        print version
  -h, --help           show this help

INTERACTIVE KEYS
  ↑↓/j k  move      ↵ open      esc/←  back      /  search      q  quit
  In a record: y copy · s save · b inspect blobs · g/G top/bottom

EXAMPLES
  atp srtfisher.bsky.social
  atp did:plc:abc123 --dump app.bsky.feed.post > posts.json
`;

async function runJson(args: Args): Promise<void> {
  if (!args.target) {
    console.error("A handle or DID is required for --json/--dump.");
    process.exit(1);
  }
  const identity = await resolveIdentity(args.target, args.pds);
  if (args.dump) {
    const records = await listAllRecords(identity.pds, identity.did, args.dump);
    console.log(JSON.stringify(records, null, 2));
  } else {
    const repo = await describeRepo(identity.pds, identity.did);
    console.log(
      JSON.stringify(
        {
          handle: identity.handle,
          did: identity.did,
          pds: identity.pds,
          handleVerified: identity.handleVerified,
          collections: repo.collections,
        },
        null,
        2,
      ),
    );
  }
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    process.stdout.write(HELP);
    return;
  }
  if (args.version) {
    console.log(pkg.version);
    return;
  }

  if (args.json) {
    try {
      await runJson(args);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    }
    return;
  }

  if (!process.stdin.isTTY) {
    console.error(
      "atp needs an interactive terminal. For scripting, use --json or --dump <collection>.",
    );
    process.exit(1);
  }

  const { waitUntilExit } = render(
    <Root initialInput={args.target} pdsOverride={args.pds} />,
  );
  await waitUntilExit();
}

void main();

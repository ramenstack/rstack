# Notices

Ramenstack is a port of pstack to Claude Code. It contains work from three sources, all under the MIT License.

| Work | Copyright | Where it came from | What derives from it |
| --- | --- | --- | --- |
| pstack 0.15.51 | Copyright (c) 2026 Lauren Tan | https://github.com/cursor/plugins/tree/main/pstack at commit `aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb` | Every skill, agent, script and guide page except the three skills in the next row |
| cursor-team-kit | Copyright (c) 2026 Cursor | https://github.com/cursor/plugins/tree/main/cursor-team-kit at the same commit | `skills/deslop`, `skills/control-cli`, `skills/control-ui` |
| The port | Copyright (c) 2026 ramenstack | This repository | The changes that make the above native to Claude Code, and the tooling in `scripts/` and `upstream/` |

The upstream license texts are kept unchanged in [`licenses/pstack-LICENSE`](./licenses/pstack-LICENSE) and [`licenses/cursor-team-kit-LICENSE`](./licenses/cursor-team-kit-LICENSE). [`LICENSE`](./LICENSE) covers the repository as a whole and carries all three copyright notices.

`upstream/manifest.tsv` lists every upstream file with its checksum. `upstream/port-map.json` records whether each one was copied byte-for-byte, ported, or dropped, and why. `node scripts/check-port.mjs` verifies both.

The PR watcher in `skills/ramen-mode/scripts/` installs [commander](https://github.com/tj/commander.js) 14.0.0 (MIT) the first time it runs. Nothing from it is stored in this repository.

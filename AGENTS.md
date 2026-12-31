# AGENTS.md

MarginFold is a zero-bundler Manifest V3 browser extension (Chrome, Brave, Edge, Opera, Firefox) for passage-anchored threaded replies inside ChatGPT.

## Working Style (Always On)

- **Think & surface assumptions first (Karpathy):** Read the code a change touches and trace callers/tests before editing. When a request is ambiguous or a simpler option exists, state the trade-off briefly or ask.
- **Smallest complete change (Ponytail):** Reuse existing helpers and platform APIs; skip speculative abstractions, unrequested options, extra dependencies, and unrelated refactors. Every changed line should trace to the request. Never cut validation at trust boundaries, data-loss protection, security, or accessibility.
- **Verify current docs before coding (Context7):** When touching Chrome/Edge/Firefox MV3 APIs, manifest rules, store requirements, or external libraries, verify current docs (`context7` MCP or official MDN/Chrome/Microsoft/Mozilla docs) rather than guessing from memory.
- **Evidence before assertions:** Run checks and read actual output before claiming a fix or build works. End replies concisely with anything skipped or unverified.

## Repository Rules

- **Plain JS, no bundler:** `extension/` loads unpacked directly in Chromium browsers. Keep root `package.json` free of `"type": "module"` (CommonJS `tests/worker.test.js` uses `require()`).
- **Version & manifest parity:** Keep `extension/manifest.json`, `extension/popup.html`, and `package.json` versions in sync. Do not bump versions unless releasing. Keep Firefox-only manifest overrides in `manifest/firefox.json` and build via `tools/package.mjs`; never mutate `extension/manifest.json` for Firefox.
- **Git hygiene:** Make small, focused commits stacked locally and push once when verification passes (never push one commit at a time). Never run `git add -A` or touch unrelated dirty/untracked user files (e.g. `showcase-video/`). Do not use em dashes in prose, docs, or commit messages.
- **Data safety:** Preserve `chrome.storage.local` branch schemas, stale-tab concurrency checks, and top-frame `https://chatgpt.com` sender validation.

## Verification

- Full suite: `npm test` (`test:unit`, `test:keyboard`, `test:polish`).
- Store packages: `npm run build` (writes reproducible ZIPs to `dist/`).
- Firefox AMO lint: `npm run lint:firefox`.

## Workspace Skills

- Release & store publishing: [release-extension](.agents/skills/release-extension/SKILL.md)
- UI & browser verification: [verify-ui](.agents/skills/verify-ui/SKILL.md)
- Store screenshots & assets: [store-screenshots](.agents/skills/store-screenshots/SKILL.md)
- Security & reliability review: [security-review](.agents/skills/security-review/SKILL.md)

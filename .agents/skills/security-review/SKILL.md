---
name: security-review
description: >-
  Use this skill when modifying extension/worker.js, manifest.json,
  manifest/firefox.json, message handlers, storage diffs, stream/search parsing,
  HTML/image/selector rendering, or auditing MarginFold changes for bugs and vulnerabilities.
---

# MarginFold Security & Reliability Review

## Trust Boundaries to Check

1. **Runtime message senders (`extension/worker.js`):**
   - `onMessage` save requests must verify `sender.tab`, `sender.frameId === 0`, and `https://chatgpt.com` origin.
   - Save keys must match safe `branch:/...` paths without traversal (`..`), query strings, fragments, or control characters (keep queued SPA saves across `history.pushState` working).
2. **Storage deltas (`saveChanges` & `persist`):**
   - Reject non-array updates, prototype-pollution keys (`__proto__`, `constructor`, `prototype`), immutable field overrides (`id`, `history`), and self-parenting cycles.
   - Keep stale-tab concurrency checks intact and use compact canonical removal tokens (`rowVersion`) so large branches (>5 MB) and 201+ node subtrees delete cleanly.
   - Ensure failed final `persist()` rolls back live state before any queued save snapshots `branches`, and guard `render()` while `job.saving` is true.
3. **LLM streaming, web search & lookup grounding:**
   - Bound SSE buffer and answer growth; cancel paint timers on stop, disconnect, reset, done, error, and navigation.
   - Skip blank/`[DONE]` SSE frames, guard `JSON.parse`, and anchor citation parsing so embedded `Title:` lines inside snippets cannot spoof sources.
   - Keep lookup grounding restricted to prior source/user content (not latest question self-echo, substrings, primitive JSON refs, or unquoted assistant guesses).
4. **DOM & asset rendering (`extension/content.js`):**
   - Validate rendered `data:image` URLs against size and strict base64 regex.
   - Wrap stored `b.fallback` selectors in `try/catch`; guard optional quote strings before `.slice()`.
   - Avoid passing untrusted strings to `innerHTML`.

## Verification

```bash
npm test
npm run build
npm run lint:firefox
```

Confirm all tests pass with `0 errors, 0 warnings`, and `lint:firefox` reports `0 errors, 0 notices`.

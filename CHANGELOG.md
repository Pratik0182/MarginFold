# Changelog

## 1.1.1

### Fixed & Polished
- Make the surface polish default everywhere (squircle composer, rolling reply counts, copy symbol-replace morph, larger hit areas) and remove the experimental toggle.
- Fix the `#close` button hover tooltip blank square, single-line branch title truncation, search close `×` icon alignment, swatch hit-area spacing, and reply count cache reset on navigation.
- Guard the copy-reset timer and clear the copied state when clipboard copy fails.
- Prevent a render crash when pinning or re-rendering while a branch's final save is still pending.
- Preserve unsent image attachments across window focus reloads and keep questions editable if the final local save fails (rolling back queued snapshots consistently).

### Security & Reliability
- Validate worker storage deltas (safe keys, immutable `id`/`history`, self-parent rejection, bounded mutations) and switch client removals to compact canonical hash tokens so large branches (>5 MB) and 201+ node subtrees delete cleanly with stale-tab protection preserved.
- Keep queued draft saves working across ChatGPT SPA navigation while enforcing top-frame `https://chatgpt.com` sender checks and valid `branch:/...` keys.
- Tighten lookup grounding against self-echo, substring matches, primitive JSON crashes, prior unquoted assistant guesses, and older-image bypasses.
- Cap SSE stream buffering, harden Exa search parsing against spoofed `Title:` lines and `[DONE]` frames, and clear streaming paint timers on stop, disconnect, or navigation.
- Tighten sent-image `data:image` base64 validation, guard malformed CSS fallback selectors, and guard `Rename` when a branch has no quote text.

### Repo
- Add MIT `LICENSE`, GitHub bug/feature issue templates, and update `README.md` with store download links and live badges.

## 1.1.0

- Add a theme-matched toolbar popup with **Open/Close Sidebar**, **New Branch**, **Search**, and a live **Light / Dark** theme toggle synced across tabs and isolated input frames.
- Make the refined UI transitions default everywhere: origin-aware action menu, expanding search bar, inline hold-to-delete (mouse, touch, and keyboard) replacing the second confirmation popup, streaming shimmer skeleton with word-by-word reveal, and liquid fill on Pin.
- Unify transparent-corner rounded squircle icons across the extension package, popup, sidebar, floating rail, store icon, and README screenshots.
- Fix repeat Search closing the bar, live streaming chunk word reveal, stale programmatic scroll closing the action menu, and hold-to-delete cleanup on SPA navigation.
- Drop redundant font preload mismatch warnings and refresh documentation.

## 1.0.4

- Find a compatible free model in Kilo’s live catalog when a model is removed. Keep image attachments and try a second candidate if the first is unavailable or rate limited upstream.

## 1.0.3

- Keep cleared reply quotes from returning when the tab regains focus.
- Separate ordinary text clicks from the highlight reply gesture.

## 1.0.2

- Keep the highlight reply menu clear of sidebar controls.
- Show the visible text of the exact answer selected for a quoted reply.

## 1.0.1

- Quote an earlier answer with Reply and continue in the same branch.
- Render recognizable plain-text equations in saved replies.
- Search public sources on request and show citation cards.
- Attach up to four images and see generation time for each new reply.
- Use anonymous long-context replies with automatic text fallback.

## 1.0.0

- Create threads anchored to highlighted passages in ChatGPT.
- Follow nested replies, reopen saved branches and search branch history.
- Use local drafts, color labels, pinned branches and Markdown or math in replies.
- Choose a model route and stream responses through Kilo.

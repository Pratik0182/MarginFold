# Changelog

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

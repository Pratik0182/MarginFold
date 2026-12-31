---
name: verify-ui
description: >-
  Use this skill when modifying MarginFold's sidebar UI, Shadow DOM styles, popup,
  composer/search/rename iframes, animations, Light/Dark themes, or SPA navigation behavior.
---

# Verify MarginFold UI

## Checks Before Editing

- Remember all text inputs (composer, rename, search) live in small same-origin iframes so ChatGPT's global keyboard shortcuts cannot steal keystrokes.
- Keep styles scoped inside the closed Shadow DOM (`extension/content.js`) or `extension/anchors.css` (page highlight anchors only).
- Avoid CSS shorthands that accidentally reset earlier rules (for example, `text-wrap: pretty` resets `text-wrap-mode` and breaks `white-space: nowrap` truncation).
- Avoid overwriting existing `::before`/`::after` pseudo-elements (tooltips, icons) with hit-area expanders.

## Verification Steps

1. For bug fixes, define a **machine-checkable assertion** (computed style, DOM attribute, bounding rect, or storage write check) and confirm it fails before the fix and passes after.
2. Run the headless Chrome CDP suites:
   ```bash
   npm run test:keyboard
   npm run test:polish
   ```
   Confirm exit code `0`, `0` runtime errors, and `0` runtime warnings. Set `PREVIEW=1` to save visual screenshots to the temp directory and inspect them when changing layout, icons, or animations.
3. Verify affected edge cases when applicable:
   - Both **Dark** and **Light** themes via the popup toggle.
   - Single-line truncation on long branch titles (no horizontal overflow).
   - Tooltip rendering on `#close` and icon alignment on `#find form button`.
   - SPA navigation (`history.pushState`) mid-hold and with queued saves.
   - `focus` reload preserving unsent image attachments and live edits.
   - `prefers-reduced-motion: reduce` respects animation guards.
3. Also run `npm run test:unit` and `npm run build` if `worker.js`, `manifest.json`, `popup.html`, or packaging changed.

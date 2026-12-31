---
name: release-extension
description: >-
  Use this skill when bumping MarginFold's version, building Chrome/Edge/Opera/Firefox
  store packages, running AMO lint checks, creating a release tag, or publishing a GitHub Release.
---

# Release MarginFold

## Steps

1. Confirm the target semver `X.Y.Z` with the user (never bump unprompted).
2. Update the version in all three files (required by `tools/package.mjs`):
   - `extension/manifest.json` (`"version": "X.Y.Z"`)
   - `extension/popup.html` (`>vX.Y.Z<`)
   - `package.json` (`"version": "X.Y.Z"`)
3. Add a concise `## X.Y.Z` section to `CHANGELOG.md` listing only user-visible, reliability, and security changes since the previous tag. No em dashes.
4. Run full verification:
   ```bash
   npm test
   npm run build
   npm run lint:firefox
   ```
   Confirm `test:unit`, `test:keyboard`, and `test:polish` all exit `0` with `0 errors, 0 warnings`, and `lint:firefox` reports `0 errors, 0 notices`.
5. Verify both generated archives in `dist/`:
   - `dist/MarginFold-vX.Y.Z.zip` (Chrome, Brave, Edge, Opera)
   - `dist/MarginFold-firefox-vX.Y.Z.zip` (Firefox AMO; uses `manifest/firefox.json` overlay)
6. Commit only release files (`extension/manifest.json`, `extension/popup.html`, `package.json`, `CHANGELOG.md`, and any updated test version fixtures), create annotated tag `vX.Y.Z`, and push once:
   ```bash
   git push origin main vX.Y.Z
   ```
7. Confirm `.github/workflows/release.yml` attaches both ZIPs to the GitHub Release, or publish locally with `gh release create vX.Y.Z dist/*.zip` if needed.

## Store Asset Reminders

- Chrome Web Store: `dist/MarginFold-vX.Y.Z.zip`
- Microsoft Edge Add-ons: `dist/MarginFold-vX.Y.Z.zip` (PNG images required; `300x300` logo in `docs/store/edge-logo-300.png`, `1280x800` screenshots)
- Firefox AMO: `dist/MarginFold-firefox-vX.Y.Z.zip` (own JS is unminified plain JS; no source archive needed unless a bundler is added)

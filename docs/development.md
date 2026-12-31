# Development

## Repository layout

| Path | Purpose |
| --- | --- |
| [`extension/`](../extension/) | Loadable Chromium MV3 extension (`manifest.json`, content script, background worker, popup, bundled assets) |
| [`manifest/`](../manifest/) | Browser-specific manifest overlays (e.g., `firefox.json` for AMO packaging) |
| [`tools/`](../tools/) | Zero-dependency packaging script producing reproducible Chromium and Firefox store ZIPs |
| [`docs/`](./) | User guide, privacy details, screenshots, and store assets |
| [`tests/`](../tests/) | Worker tests, headless browser fixtures, and an optional live provider check |
| [`.github/`](../.github/) | Issue templates, PR template, CI test workflow, and tagged release workflow |

## Load an unpacked build

Download or clone this repository for development. Open `chrome://extensions` in Chrome, `edge://extensions` in Edge, or `brave://extensions` in Brave, enable **Developer mode**, then choose **Load unpacked** and select `extension/`. Open or refresh ChatGPT.

For Firefox, run `npm run build:firefox`, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and choose `dist/MarginFold-firefox-v*.zip`.

If you have an existing unpacked copy, update the files inside its current folder and click **Reload** on that extension entry to keep the same extension identity and local data.

## Test

Run from the repository root with Node.js 24:

```bash
npm run test:unit
npm run test:keyboard
npm run test:polish
```

Or run all three together with `npm test`.

The browser fixtures use a temporary Chrome profile on Windows. Set `BRANCH_BROWSER` to the full browser executable path to use Brave or another Chromium browser.

For an optional live smoke test, run `node tests/online.test.cjs`. It defaults to Brave on Windows and sends synthetic prompts to the anonymous gateway. CI uses local fixtures only. Set `PREVIEW=1` before a browser test to write screenshots to the temporary directory.

## Package for stores

Build both reproducible ZIPs into `dist/` (with `manifest.json` at archive root and POSIX `/` entry paths):

```bash
npm run build
```

Or target a single browser:

```bash
npm run build:chromium
npm run build:firefox
```

The packaging script verifies that `extension/manifest.json` and `extension/popup.html` match versions, applies `manifest/firefox.json` for Firefox without modifying `extension/manifest.json`, and rejects unexpected dotfiles or sourcemaps.

To lint the Firefox package before uploading to AMO:

```bash
npm run lint:firefox
```

Tagging a release (`vX.Y.Z`, matching `extension/manifest.json` and `package.json`) triggers `.github/workflows/release.yml` to run the test suite, build and validate both archives, and attach them to the GitHub Release.

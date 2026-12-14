# Development

## Repository layout

| Path | Purpose |
| --- | --- |
| [`extension/`](../extension/) | Loadable browser extension, with its manifest, sidebar content script, background worker and bundled assets |
| [`docs/`](./) | User guide, privacy details and screenshots from a sample conversation |
| [`tests/`](../tests/) | Worker tests, browser fixtures and an optional live provider check |
| [`.github/workflows/test.yml`](../.github/workflows/test.yml) | GitHub Actions checks on pull requests and updates to `main` |

## Load an unpacked build

Download or clone this repository for development. Open `chrome://extensions` in Chrome or `brave://extensions` in Brave, enable **Developer mode**, then choose **Load unpacked** and select `extension/`. Open or refresh ChatGPT.

If you have an existing unpacked copy, update the files inside its current folder and click **Reload** on that extension entry. This keeps the same extension identity and local data.

## Test

Run from the repository root with Node.js 24.

```powershell
node --test tests/worker.test.js tests/routing.test.cjs
node tests/keyboard.test.cjs
```

The browser fixture uses a temporary Chrome profile on Windows. Set `BRANCH_BROWSER` to the full browser executable path to use Brave or another Chrome installation.

For an optional smoke test, run `node tests/online.test.cjs`. It defaults to Brave on Windows and sends a synthetic question to Kilo. CI uses local fixtures so provider availability does not affect PR checks. Set `PREVIEW=1` before the browser test to write screenshots to the temporary directory.

## Package for the Chrome Web Store

Zip the **contents** of `extension/` so `manifest.json` is at the root of the archive.

```powershell
Compress-Archive -Path extension/* -DestinationPath MarginFold.zip -Force
tar -tf MarginFold.zip
```

After changes are reviewed and tested, use the Chrome Web Store developer dashboard to submit the archive. See [Chrome's packaging guide](https://developer.chrome.com/docs/webstore/prepare).

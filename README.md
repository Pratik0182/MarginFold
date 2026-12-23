<h1 align="center"><img src="docs/screenshots/logo-outlined.png" width="36" height="36" align="absmiddle" alt=""> MarginFold</h1>

**Highlight a sentence. Start a thread. Keep your place.**

MarginFold adds a sidebar for threaded follow-ups in ChatGPT. Select a passage, choose **Reply in MarginFold**, and ask about it in a branch anchored to the original answer.

[Features](#features) · [Installation](#installation) · [Usage](#usage) · [Architecture](#architecture) · [Testing](#testing) · [Privacy](docs/privacy.md)

## See it in action

| Highlight a passage | Follow the thread |
| --- | --- |
| Select a sentence and click **Reply in MarginFold** to anchor a new branch to it. | Highlight a phrase in a branch answer to open a deeper reply. Parent and child branches stay connected in the tree. |
| <img src="docs/screenshots/highlight.png" width="370" alt="Selected sentence about steam with the MarginFold reply and color controls"> | <img src="docs/screenshots/branch.png" width="330" alt="MarginFold tree showing three nested bread-baking questions"> |

[Quoted replies](docs/store/03-quoted-reply.jpg) · [Image attachments](docs/store/04-image-attachments.jpg) · [Sources and equations](docs/store/05-sources-and-math.jpg) · [Branch search](docs/store/search-demo.jpg)

## Features

- Anchored side-by-side branches linked to any highlighted passage in ChatGPT.
- Nested child branches, quoted replies, branch search, rename, pin, and color tags.
- Toolbar popup with quick **Open/Close Sidebar**, **New Branch**, **Search**, and a live **Light / Dark** theme toggle synced across tabs.
- Built-in smooth UI interactions: origin-aware action menu, expanding search bar, inline hold-to-delete (mouse, touch, and keyboard), shimmer skeleton with word-by-word streaming reveal, and liquid fill on pin.
- Up to four image attachments per follow-up, plus KaTeX math and Markdown rendering.
- Browser-local branch history, theme preference, and draft persistence without requiring a separate account.

## Installation

Install MarginFold in Chrome or Brave from the [Chrome Web Store](https://chromewebstore.google.com/detail/hdmhiomjlmdclioabcaodhekpiglbfik).

[GitHub Releases](https://github.com/Pratik0182/MarginFold/releases) also provides versioned ZIPs for manual installation. [See unpacked installation instructions](docs/development.md).

## Usage

1. Open a ChatGPT conversation and select a passage in an answer (or open the toolbar popup).
2. Click **Reply in MarginFold**, enter your question, and click **Ask**.
3. Use **Reply** beneath an answer to quote it in the current branch. Highlight text and select **Reply in MarginFold** to create a child branch.
4. Click the `⋯` menu to recolor, pin, rename, or hold **Delete** (`950ms`) to remove a branch and its nested replies.

[See the illustrated guide](docs/usage.md).

## Architecture and API Routing

- [extension/popup.html](extension/popup.html), [extension/popup.css](extension/popup.css), and [extension/popup.js](extension/popup.js) implement the browser toolbar popup and synced Light / Dark theme toggle.
- [extension/content.js](extension/content.js) and [extension/anchors.css](extension/anchors.css) inject the Shadow DOM sidebar, floating rail, passage anchors, hold-to-delete flow, and KaTeX/`markdown-it` message rendering on ChatGPT pages.
- [extension/worker.js](extension/worker.js) handles Chrome extension runtime messaging (`chrome.runtime.onMessage`), context-menu actions, and inference requests routed to Kilo's anonymous API alongside search grounding.
- [extension/icons](extension/icons) ships unified transparent-corner squircle icons (`16`, `32`, `48`, `128px`) matching the store icon and docs assets.
- On each **Ask**, MarginFold builds a bounded context from the loaded conversation, selected passage, branch history, question, and attached images. Long conversations may be shortened to fit; see [privacy and permissions](docs/privacy.md).

## Testing

Run the worker, routing, and headless browser regression tests with Node.js 24 (see [development guide](docs/development.md) and [CI workflow](.github/workflows/test.yml)):

```powershell
node --test tests/worker.test.js tests/routing.test.cjs
node tests/keyboard.test.cjs
```

## Support and development

- [Report a bug](https://github.com/Pratik0182/MarginFold/issues) with your browser version, extension version, and steps to reproduce.
- [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md)

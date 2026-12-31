<p align="center">
  <a href="https://chromewebstore.google.com/detail/hdmhiomjlmdclioabcaodhekpiglbfik">
    <img src="docs/screenshots/logo-outlined.png" width="76" height="76" alt="MarginFold logo">
  </a>
</p>

<h1 align="center">MarginFold</h1>

<p align="center">Threaded, passage-anchored follow-up replies inside ChatGPT.</p>

<p align="center">
  <b>Download:</b>
  <a href="https://chromewebstore.google.com/detail/hdmhiomjlmdclioabcaodhekpiglbfik">Chrome / Chromium</a> |
  <a href="https://chromewebstore.google.com/detail/hdmhiomjlmdclioabcaodhekpiglbfik">Brave / Edge</a> |
  <a href="https://github.com/Pratik0182/MarginFold/releases/latest">Manual ZIP</a> |
  <a href="https://www.youtube.com/watch?v=XJT6GvyDJoc">Video</a> |
  <a href="docs/usage.md">Guide</a> |
  <a href="docs/privacy.md">Privacy</a> |
  <a href="https://github.com/Pratik0182/MarginFold/issues">Issues</a>
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/hdmhiomjlmdclioabcaodhekpiglbfik"><img src="https://img.shields.io/chrome-web-store/v/hdmhiomjlmdclioabcaodhekpiglbfik?label=Chrome%20Web%20Store&logo=googlechrome&logoColor=white" alt="Chrome Web Store Version"></a>
  <a href="https://chromewebstore.google.com/detail/hdmhiomjlmdclioabcaodhekpiglbfik"><img src="https://img.shields.io/chrome-web-store/users/hdmhiomjlmdclioabcaodhekpiglbfik?label=Users&color=brightgreen" alt="Chrome Web Store Users"></a>
  <a href="https://chromewebstore.google.com/detail/hdmhiomjlmdclioabcaodhekpiglbfik"><img src="https://img.shields.io/chrome-web-store/rating/hdmhiomjlmdclioabcaodhekpiglbfik?label=Rating&color=blue" alt="Chrome Web Store Rating"></a>
  <a href="https://github.com/Pratik0182/MarginFold/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/Pratik0182/MarginFold/test.yml?label=Tests" alt="Tests Status"></a>
  <a href="https://github.com/Pratik0182/MarginFold/releases/latest"><img src="https://img.shields.io/github/v/release/Pratik0182/MarginFold?label=Release" alt="Latest Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Pratik0182/MarginFold?label=License" alt="MIT License"></a>
</p>

## Overview

MarginFold opens a side panel beside your ChatGPT conversation so clarifying questions do not bury the main answer. Highlight any sentence, select **Reply in MarginFold**, and keep nested follow-ups anchored to the exact passage you selected.

- **Anchored threads:** Highlight text in a ChatGPT response or inside a branch reply to start a nested follow-up.
- **Organize and find:** Color-code highlights, rename or pin branches, collapse subtrees, and search across saved threads.
- **Local storage:** Branches, drafts, colors, and theme preference stay in `chrome.storage.local` with no separate MarginFold account.
- **Light and Dark themes:** Toggle themes live from the toolbar popup alongside quick sidebar, new branch, and search actions.

| Highlight a passage | Nested threads | Toolbar popup |
| --- | --- | --- |
| <img src="docs/screenshots/highlight.png" width="270" alt="Highlighting a sentence with the Reply in MarginFold bar"> | <img src="docs/screenshots/branch.png" width="260" alt="Three-level nested branch thread in MarginFold"> | <img src="docs/screenshots/popup.png" width="240" alt="MarginFold toolbar popup with Light and Dark theme toggle"> |

## Install

1. **Chrome, Brave, Edge, Arc, Opera, Vivaldi:** Install from the [Chrome Web Store](https://chromewebstore.google.com/detail/hdmhiomjlmdclioabcaodhekpiglbfik).
2. **Manual (unpacked):** Download the latest ZIP from [GitHub Releases](https://github.com/Pratik0182/MarginFold/releases/latest), unzip it, open `chrome://extensions`, enable **Developer mode**, and click **Load unpacked** pointing to the `extension` folder.

## Testing

```bash
node --test tests/worker.test.js tests/routing.test.cjs
node tests/keyboard.test.cjs
node tests/polish.test.cjs
```

## Privacy & Permissions

Branches are saved locally in your browser via `chrome.storage.local`. MarginFold only runs on `https://chatgpt.com/*` and sends prompts you submit in a branch to the inference and web search endpoints listed in [docs/privacy.md](docs/privacy.md).

---

<p align="center">
  <a href="docs/usage.md">Usage</a> ·
  <a href="docs/screenshots/search.png">Search</a> ·
  <a href="docs/privacy.md">Privacy</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="docs/development.md">Development</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="SECURITY.md">Security</a> ·
  <a href="LICENSE">MIT License</a>
</p>

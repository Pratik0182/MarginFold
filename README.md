# MarginFold

**Highlight a sentence. Start a thread. Keep your place.**

MarginFold is a Chrome and Brave extension for branching ChatGPT conversations. Highlight part of a reply, choose **Reply in MarginFold**, and ask a follow-up in the sidebar. The branch stays linked to the passage while the main conversation stays in view.

## Installation

### Chrome

1. Download or clone this repository.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the [`Branch-Lite`](Branch-Lite/) folder.
4. Open or refresh [ChatGPT](https://chatgpt.com/).

### Brave

Follow the same steps from `brave://extensions`. Load the same `Branch-Lite` folder.

### Updating an existing installation

If you already loaded this checkout's `Branch-Lite` folder, click **Reload** on the extensions page and refresh your ChatGPT tabs. If you installed from a separate copy, update the files in your existing unpacked folder, including `fonts/`, `icons/`, and `vendor/`. Reload the existing entry to keep its browser storage.

## Everyday use

- Select a passage and use **Reply in MarginFold** to start an anchored branch.
- Use **New branch** to start an unanchored follow-up, or **Reply** beneath a branch answer to start a nested branch.
- Use **Search branches** to find titles, passages, questions, and answers in the current conversation.
- Open the three-dot menu to color, pin, rename, or delete a branch. Deleting a parent also deletes its descendants.
- Pick a preferred model in the composer. MarginFold tries eligible fallback routes when a model fails or is rate-limited.

## Data and limitations

Branch histories and drafts are stored in the browser's local extension storage. When you ask a question, MarginFold sends the relevant branch history, selected passage and accessible ChatGPT context to [Kilo's AI gateway](https://kilo.ai/docs/gateway/authentication). Large requests may be shortened. Avoid sending sensitive conversations. Model availability and rate limits depend on the provider.

The first edit to branch data from older versions keeps a one-time local backup of that conversation. The extension bundles its fonts and Markdown and math renderers. It renders Markdown without enabling raw HTML or remote images.

## Development

| Path | Purpose |
| --- | --- |
| [`Branch-Lite/`](Branch-Lite/) | Loadable Manifest V3 extension, including the sidebar, worker and bundled assets |
| [`tests/`](tests/) | Worker tests, isolated browser fixtures and optional live gateway check |
| [`.github/workflows/test.yml`](.github/workflows/test.yml) | GitHub Actions regression checks |
| [`.coderabbit.yaml`](.coderabbit.yaml) | CodeRabbit review settings |

Run from the repository root with Node.js 24. The extension and test suite use bundled files and Node built-ins.

```powershell
node --test tests/worker.test.js tests/routing.test.cjs
node tests/keyboard.test.cjs
```

The browser fixture defaults to Chrome on Windows and uses a temporary profile. Set `BRANCH_BROWSER` to the full path to the Brave executable to run the same tests there.

For an optional live check, run `node tests/online.test.cjs`. It defaults to Brave on Windows, loads the extension in a temporary profile, and sends a synthetic prompt to Kilo. CI uses local fixtures so provider downtime does not affect PR checks.

Report bugs in [GitHub Issues](https://github.com/Pratik0182/MarginFold/issues) with the browser version and steps to reproduce.

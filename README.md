<h1 align="center"><img src="docs/screenshots/logo-outlined.png" width="36" height="36" align="absmiddle" alt=""> MarginFold</h1>

**Highlight a sentence. Start a thread. Keep your place.**

MarginFold adds a sidebar for threaded follow-ups in ChatGPT. Select a passage, choose **Reply in MarginFold**, and ask about it in a branch anchored to the original answer.

[Installation](#installation) · [Usage](#usage) · [Privacy and permissions](docs/privacy.md) · [Development](docs/development.md)

## See it in action

| Highlight a passage | Follow the thread |
| --- | --- |
| Select a sentence and click **Reply in MarginFold** to anchor a new branch to it. | Highlight a phrase in a branch answer to open a deeper reply. Parent and child branches stay connected in the tree. |
| <img src="docs/screenshots/highlight.png" width="370" alt="Selected sentence about steam with the MarginFold reply and color controls"> | <img src="docs/screenshots/branch.png" width="330" alt="MarginFold tree showing three nested bread-baking questions"> |

[Quoted replies](docs/store/03-quoted-reply.jpg) · [Image attachments](docs/store/04-image-attachments.jpg) · [Sources and equations](docs/store/05-sources-and-math.jpg) · [Branch search](docs/store/search-demo.jpg)

## Installation

Install MarginFold in Chrome or Brave from the [Chrome Web Store](https://chromewebstore.google.com/detail/hdmhiomjlmdclioabcaodhekpiglbfik).

[GitHub Releases](https://github.com/Pratik0182/MarginFold/releases) also provides versioned ZIPs for manual installation. [See unpacked installation instructions](docs/development.md).

## Usage

1. Open a ChatGPT conversation and select a passage in an answer.
2. Click **Reply in MarginFold**, enter your question, and click **Ask**.
3. Use **Reply** beneath an answer to quote it in the current branch. Highlight text and select **Reply in MarginFold** to create a child branch.

The sidebar also lets you rename, pin, color, and delete branches. [See the illustrated guide](docs/usage.md).

## How replies work

Use the send button to ask a follow-up. Click **Attach images** or paste up to four images into the composer. Each reply shows its generation time. MarginFold requires no separate account.

MarginFold stores branch history and drafts in your browser. On each **Ask**, it reads the loaded conversation again and sends the selected passage, branch history, question and included images to Kilo and its inference provider. Long conversations may be shortened to fit. Free model availability and rate limits can vary. [Privacy and permissions](docs/privacy.md).

## Support and development

- [Report a bug](https://github.com/Pratik0182/MarginFold/issues) with your browser version, extension version, and steps to reproduce.
- [Develop, test, or package the extension](docs/development.md).

- [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md)

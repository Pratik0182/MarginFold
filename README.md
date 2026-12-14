<h1 align="center"><img src="docs/screenshots/logo-outlined.png" width="36" height="36" align="absmiddle" alt=""> MarginFold</h1>

**Highlight a sentence. Start a thread. Keep your place.**

MarginFold adds a sidebar for threaded follow-ups in ChatGPT. Select a passage, choose **Reply in MarginFold**, and ask about it in a branch anchored to the original answer.

[Installation](#installation) · [Usage](#usage) · [Privacy and permissions](docs/privacy.md) · [Development](docs/development.md)

## See it in action

| Highlight a passage | Follow the thread |
| --- | --- |
| Select a sentence and click **Reply in MarginFold** to anchor a new branch to it. | Highlight a phrase in a branch answer to open a deeper reply. Parent and child branches stay connected in the tree. |
| <img src="docs/screenshots/highlight.png" width="370" alt="Selected sentence about steam with the MarginFold reply and color controls"> | <img src="docs/screenshots/branch.png" width="330" alt="MarginFold tree showing three nested bread-baking questions"> |

## Installation

MarginFold is being prepared for the **Chrome Web Store**. The install link will appear here once the listing is live. The store is the intended installation path for Chrome and Brave users.

## Usage

1. Open a ChatGPT conversation and select a passage in an answer.
2. Click **Reply in MarginFold**, enter your question, and click **Ask**.
3. Use **Reply** beneath a branch answer to go deeper. Use **Search branches** to jump to a saved thread.

The sidebar also lets you rename, pin, color, and delete branches. [See the illustrated guide](docs/usage.md).

## How replies work

MarginFold stores branch history and drafts in your browser. When you click **Ask**, it sends the question and relevant conversation context to Kilo's AI gateway. Free model availability can vary. [Privacy and permissions](docs/privacy.md).

## Support and development

- [Report a bug](https://github.com/Pratik0182/MarginFold/issues) with your browser version, extension version, and steps to reproduce.
- [Develop, test, or package the extension](docs/development.md).

- [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md)

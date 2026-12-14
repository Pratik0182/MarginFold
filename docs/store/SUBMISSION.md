# Chrome Web Store submission

## Store listing

### Name

MarginFold – Threaded Replies for ChatGPT

### Short description

Highlight a sentence. Start a thread. Ask follow-up questions in an anchored sidebar without losing your place.

### Description

Highlight any passage in a ChatGPT answer and open a follow-up thread beside the original conversation. Select text inside a branch reply to start a child thread, or search branches and jump back to the context that started the discussion.

MarginFold supports nested replies, colored highlights, branch search, pinned branches, drafts, and Markdown and math in replies. It stores branches in your browser and streams generated replies through Kilo's model gateway. Model availability and rate limits can vary.

MarginFold is an independent extension and is not affiliated with OpenAI.

### Suggested category and language

Productivity · English

## Privacy practices

### Single purpose

Create and manage follow-up threads anchored to selected passages in ChatGPT.

| Dashboard entry | Explanation |
| --- | --- |
| `storage` | Saves branch history, highlights, local settings, drafts and recent request diagnostics. |
| `contextMenus` | Adds Ask in MarginFold to the browser menu for text selected on ChatGPT. |
| `https://chatgpt.com/*` | Places the sidebar on ChatGPT and accesses the conversation text needed for the branch the user chooses to ask about. |
| `https://ai-gateway.kilo.ai/*` | Sends user-initiated contextual follow-up requests and receives streamed replies. |
| Remote code | JavaScript, styles, fonts, and renderers ship in the archive. The remote endpoint returns model data rendered as text, Markdown and math. |
| User data | Disclose website content and personal communications. Prompts and chat content may also contain personal information. Review the current dashboard categories against the actual data flow before certifying. |
| Privacy policy URL | Use the [public MarginFold privacy policy](https://gist.github.com/Pratik0182/d4fa972a064ce2dce3074031b3e5f33a). The [source policy](../PRIVACY-POLICY.md) is also in this repository. |
| Reviewer test steps | On ChatGPT, open a conversation with a sample answer, select a sentence, and choose Reply in MarginFold. Ask a follow-up. Open Search branches and select the saved thread. No separate MarginFold login is required. |

## Upload files

- **Extension ZIP** · `MarginFold.zip` from the repository root, with `manifest.json` at its root.
- **Store icon** · [128 × 128 PNG](icon.png).
- **Screenshot** · [1280 × 800 walkthrough](walkthrough.jpg).
- **Small promo tile** · [440 × 280 image](promo.jpg).

## Publish

1. Open the [Chrome Web Store developer dashboard](https://chrome.google.com/webstore/devconsole) and complete publisher verification, registration and the distribution declarations that apply to the publisher.
2. Upload the extension ZIP as a new item, then complete Store listing, Privacy practices, and Distribution. Use a public privacy policy URL and a publisher-controlled support contact.
3. Submit the item for review. After approval and publication, add its official Store URL to the repository README and test installing it from the Store in a clean profile.

[Publish documentation](https://developer.chrome.com/docs/webstore/publish) · [Privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy) · [Listing images](https://developer.chrome.com/docs/webstore/images)

# Chrome Web Store submission

## Store listing

### Name

MarginFold – Threaded Replies for ChatGPT

### Short description

Highlight a passage and ask follow-ups with no separate account.

### Description

Highlight a passage in a ChatGPT answer to ask a follow-up in a sidebar thread. The thread stays attached to that passage so you can return to it later.

Use Reply to quote an answer in the current thread, or highlight text in an answer to start a nested branch. Search saved branches and organize them with colors, pins, and names.

Attach or paste up to four images in a question. Ask for a web lookup to get a reply with links to sources. Replies support Markdown, tables, and rendered equations, and show their generation time.

MarginFold stores branches in your browser. It uses Kilo for replies and Exa for web lookups. Both work without a separate account. Free service availability and rate limits can vary.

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
| `https://ai-gateway.kilo.ai/*` | Sends user-initiated follow-ups with conversation context and attached images. |
| `https://mcp.exa.ai/*` | Retrieves public sources for user-requested web lookups. |
| Remote code | JavaScript, styles, fonts, and renderers ship in the archive. The remote endpoint returns model data rendered as text, Markdown and math. |
| User data | Disclose **Website content** on Chrome Web Store and Microsoft Edge Add-ons (`websiteContent` required and `searchTerms` optional on Firefox AMO). Prompts and chat content sent when clicking **Ask** go to Kilo; explicit web lookups go to Exa. |
| Privacy policy URL | `https://github.com/Pratik0182/MarginFold/blob/main/docs/privacy.md` (full policy: [PRIVACY-POLICY.md](../PRIVACY-POLICY.md)). |
| Reviewer test steps | Open a ChatGPT conversation and highlight a sentence in an answer. Choose Reply in MarginFold and send a question. Use Reply beneath the answer to quote it in the same branch. Highlight part of the answer to create a child branch. Try attaching a sample image, asking to search the web for an official source, and reopening a saved branch from Search branches. |

## Upload files

- **Extension ZIPs** · Run `npm run build` to write reproducible archives to `dist/` (`manifest.json` at archive root):
  - **Chrome / Brave / Edge / Opera:** `dist/MarginFold-vX.Y.Z.zip`
  - **Firefox (AMO):** `dist/MarginFold-firefox-vX.Y.Z.zip` (run `npm run lint:firefox` first)
- **Store icon** · [128 × 128 PNG](icon.png) for Chrome Web Store; [300 × 300 PNG](edge-logo-300.png) for Microsoft Edge Add-ons and Firefox AMO.
- **Screenshots** · five 1280 × 800 images (JPG/PNG for Chrome & Firefox; **PNG required** for Microsoft Edge Add-ons), in listing order
  1. [Keep your place in long chats](01-anchored-reply.jpg)
  2. [Go deeper without scrolling back](02-nested-branches.jpg)
  3. [Organize side threads cleanly](03-organize-branches.jpg)
  4. [Find any thread in seconds](04-search-branches.jpg)
  5. [Control everything from your toolbar](05-toolbar-and-themes.jpg)
- **Small promo tile** · [440 × 280](promo.jpg).
- **Marquee banner** · [1400 × 560](marquee.jpg).
- **Promo video** · YouTube URL: `https://www.youtube.com/watch?v=XJT6GvyDJoc`

The screenshots use the current extension UI with fictional demonstration content. [Branch search preview](search-demo.jpg) is available for the README and support materials.

## Publish

1. Open MarginFold in the [Chrome Web Store developer dashboard](https://chrome.google.com/webstore/devconsole).
2. In **Package**, choose **Upload New Package** and select the ZIP. Update the listing and privacy disclosures for web search and image attachments.
3. Submit the existing item for review. After publication, test the update from the Store in a clean profile.

[Publish documentation](https://developer.chrome.com/docs/webstore/publish) · [Privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy) · [Listing images](https://developer.chrome.com/docs/webstore/images)

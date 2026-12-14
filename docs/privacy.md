# Privacy and permissions

## What stays in your browser

MarginFold keeps branch history, drafts, model preference and request status data in local extension storage. Branches are scoped to the ChatGPT conversation. Older saved conversations may have a one-time local backup from their first edit after a storage upgrade.

## What is sent to the model provider

When you click **Ask**, the extension sends your question and relevant accessible conversation context, including branch history and the selected passage, to [Kilo's AI gateway](https://kilo.ai/docs/gateway/authentication). Long context may be shortened. Kilo or its upstream provider generates the response. The browser extension handles the selected route and fallback. Kilo **Auto Free** lets Kilo select the underlying model.

## Browser permissions

| Permission | Purpose |
| --- | --- |
| Extension storage | Save local branches, drafts, preferences and request status |
| Context menus | Show **Ask in MarginFold** for selections on ChatGPT |
| Access to `chatgpt.com` | Render the sidebar and locate selected passages |
| Access to `ai-gateway.kilo.ai` | Send requests and stream model responses |

Markdown, math rendering and fonts are bundled with the extension. The sidebar does not load remote images from model replies.

See the [full privacy policy](PRIVACY-POLICY.md).

# Privacy and permissions

## What stays in your browser

MarginFold keeps branch history, submitted images, drafts, theme preference and request diagnostics in local extension storage. Branches are scoped to the ChatGPT conversation. Older saved conversations may have a one-time local backup from their first edit after a storage upgrade.

## What is sent to the model provider

When you click **Ask**, the extension sends your question, loaded ChatGPT text, selected passage, active branch history and included images to [Kilo's anonymous free gateway](https://kilo.ai/docs/gateway/authentication#anonymous-access) and its upstream inference provider. Long context may be shortened. Inputs may be used to improve the provider's services.

Explicit web lookups send the search query to [Exa](https://exa.ai/privacy-policy). A short search follow-up may include the previous search query. Retrieved excerpts go to Kilo with the reply request.

## Browser permissions

| Permission | Purpose |
| --- | --- |
| Extension storage | Save local branches, submitted images, drafts and request status |
| Context menus | Show **Ask in MarginFold** for selections on ChatGPT |
| Access to `chatgpt.com` | Render the sidebar and locate selected passages |
| Access to `ai-gateway.kilo.ai` | Send user-initiated requests and receive replies |
| Access to `mcp.exa.ai` | Search public sources when the user requests a web lookup |

Markdown, math rendering and fonts are bundled with the extension. Reply cards show the destination domain. A remote image loads from its host only when you select **Show image**.

See the [full privacy policy](PRIVACY-POLICY.md).

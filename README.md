# MarginFold – Threaded Replies for ChatGPT

Highlight a sentence. Start a thread. Keep your place.

Version 1.0.0

To retain threads, copy all contents of Branch-Lite (including fonts, icons and vendor) over the corresponding files in your existing unpacked extension directory, reload MarginFold at brave://extensions or chrome://extensions and refresh ChatGPT. If you loaded this workspace's Branch-Lite folder directly, just reload and refresh. For a fresh install use Load unpacked on Branch-Lite. Avoid duplicate installations.

The picker sets your preferred free model. On a model-specific 429, timeout, incomplete stream or provider error, MarginFold can retry the same prompt through the other free routes once each. After 15 seconds without text, the stalled request is cancelled. A partial reply is replaced. Stop cancels generation without retry. Shared limits, exhausted routes and rejected requests can still stop generation. The question remains available for retry.

For oversized prompts, MarginFold shortens context sent to the model while keeping the question and local history intact. Otherwise each Ask includes the loaded main conversation, the selected text, ancestor replies and your question. Kilo and its upstream providers receive these, including on retries. Avoid sensitive chats. Unloaded messages and files may be unavailable.

Click a title to open or close its conversation. Use the arrow beside a parent to fold its children independently. MarginFold remembers folded groups in local storage. Jump to text moves the main page only when clicked. The Usage panel has been removed. The browser still retains up to 500 local request records for seven days, excluding prompts and answers. Delete removes a branch and its children.

Click ••• beside a branch to pin, rename or delete it. Pin moves a thread to the top of its sibling group. Rename, Copy reply, New, Stop, Retry and Delete are available inside the panel. Select text in an answer inside the panel and click Reply in MarginFold to create a nested branch. Click Reply beneath any answer to create a separate child thread for the entire answer. Reply again to create a sibling. Ask continues the current thread. Use Shift+Enter for line breaks.

https://kilo.ai/docs/gateway/authentication


The panel uses Baskerville or Baskerville Old Face where installed, with Libre Baskerville as fallback. Recursive, Source Code Pro and Libre Baskerville are bundled with their licenses in fonts/.

Pick a colored dot beside Reply in MarginFold to start a colored thread. Change its color from the three-dot menu. Completed answers render delimited LaTeX using bundled KaTeX and native MathML. Copy reply preserves the source. Unsupported formulas remain readable as source.

Markdown is rendered locally using markdown-it. HTML and remote images are disabled. When upgrading from an older offline version, keep model files and the offline runtime outside the unpacked extension folder.

MarginFold saves drafts locally, reuses an empty New branch, and supports concurrent replies. When a preexisting conversation is first edited, its previous tree is copied into local extension storage under backup-9.6:branch: followed by the conversation path. That one-time backup remains after ordinary branch deletion. To preserve local data, reload the existing extension in place. Do not uninstall it.

# Privacy Policy — Gold Dial

_Last updated: 2026-12-18_

Gold Dial is a new tab page extension. It has no server, no account, no analytics and no advertising. The developer receives no data from you.

## What is stored, and where
Your links, groups, search-engine list and appearance settings are stored **only on your device**, in the extension's local storage (`chrome.storage.local`). Nothing is uploaded or synced by the extension. You can export or delete this data at any time from Settings (Export JSON) or by removing the extension.

## Requests to third parties
- **Site icons.** To draw the icon of a link, the new tab page asks Google's favicon service (`t1.gstatic.com/faviconV2`) for the icon of that site. This request contains the **address (origin) of the link**. If Google has no icon, the extension falls back to Chrome's own local favicon cache. Google's handling of these requests is covered by Google's privacy policy.
- **Search and AI chats.** When you submit a query, your browser navigates to the engine you selected (Google, Perplexity, YouTube, Claude, ChatGPT, Gemini or one you added). That is an ordinary page visit governed by that service's own privacy policy.

## AI chat hand-off (text and images)
When you send a prompt (and optionally a pasted image) to Claude, ChatGPT or Gemini from the new tab page, the extension keeps it in local storage for at most about a minute. A small content script, which runs only on `claude.ai`, `chatgpt.com`/`chat.openai.com` and `gemini.google.com`, then types it into the chat box on that site and removes it from storage. The script does not read anything from those pages and sends nothing anywhere else. "Auto-send" can be turned off in Settings.

## Theme cache
The selected theme is also kept in the page's `localStorage` so the correct colors are used on first paint. It contains no personal data.

## Most visited sites (optional)
Reading Chrome's "most visited" list (`topSites` permission) happens **only when you click "Import"** (first-run prompt or Settings → Import sites). The result is added to your local link list and is not transmitted anywhere.

## Permissions
`storage`, `unlimitedStorage`, `favicon`, `topSites` and the content-script access to the three AI sites above are used exclusively for the features described here.

## Contact
Please open an issue in the project's GitHub repository.

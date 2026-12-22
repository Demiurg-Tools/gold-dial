# Chrome Web Store listing

**Name:** Gold Dial
**Category:** Productivity
**Language:** English

## Short description (manifest `description`, max 132 chars)
Fast new tab: search, AI chat shortcuts and unlimited speed-dial links in groups. Graphite and gold theme.

## Detailed description
Gold Dial replaces your new tab page with a clean graphite-and-gold speed dial.

★ UNLIMITED LINKS, ORGANISED YOUR WAY
Group your sites by topic, drag icons between groups, reorder groups, and make any group span one column or the full width. No limit on the number of sites.

★ SEARCH + AI IN ONE BAR
Switch between Google, Google AI Mode, Perplexity and YouTube, or add your own engines. Type a prompt — or paste a screenshot — and send it straight to Claude, ChatGPT or Gemini (you need to be logged in to those sites).

★ SHARP ICONS
Icons are fetched in high resolution, with a Chrome-cache fallback. Not happy with one? Upload your own for any link.

★ CLOCKS
A big local clock (24h) plus world clocks. Pick your own cities.

★ MAKE IT YOURS
Night, Day or follow-the-system theme, your own accent/background/text colors, 14 fonts, icon and circle size, spacing, columns, page width and labels — all adjustable live in Settings.

★ MOVE IN EASILY
Import your Chrome most-visited sites, a bookmarks export, or the export of another speed dial.

★ PRIVATE BY DESIGN
No account, no analytics, no ads. Everything is stored locally in your browser. Export or import your whole setup as JSON.

Optional: import your most visited sites from Chrome with one click (only when you ask).

A fresh install starts with one Favorites group: tacteros.com (the developer's own project), Instagram, X, TikTok, Gmail and YouTube. Delete or change any of them. The theme follows your system (Night or Day) until you pick one.

## Single purpose
Replace the new tab page with a customisable speed dial and search bar.

## Permission justifications
| Permission | Why |
|---|---|
| `storage` | Saves the user's links, groups, engines and appearance settings locally. |
| `unlimitedStorage` | A pasted screenshot is held locally for a few seconds before it is handed to the chosen AI chat; screenshots and custom icons can exceed the default quota. |
| `favicon` | Fallback source for site icons from Chrome's local favicon cache. |
| `topSites` | Optional one-click import of the user's own most-visited sites. Read only when the user clicks Import; never transmitted. |
| Content script on `claude.ai`, `chatgpt.com`, `chat.openai.com`, `gemini.google.com` | Types the prompt/image that the user submitted from the new tab page into the chat box of the chosen site. It acts only when such a request is pending (< 60 s old), reads nothing from the page and sends nothing anywhere. |
| Remote code | None. All code is bundled. |

## Privacy tab answers
- Data collected by the developer: **none**.
- Data handled locally: website content typed by the user (prompts/images, transient), web history (top sites, only on click, local only).
- Certify: not sold, not used for unrelated purposes, not used for creditworthiness/lending.
- Privacy policy URL: `https://github.com/Demiurg-Tools/gold-dial/blob/main/PRIVACY.md` _(the repository must be public for this link to open)_

## Images
- Icon 128×128: `extension/icons/icon128.png`
- Screenshots 1280×800: `store/screenshots/`
- Small promo tile 440×280: `store/promo-small-440x280.png`

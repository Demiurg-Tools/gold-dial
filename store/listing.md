# Chrome Web Store listing

**Name:** Gold Dial
**Category:** Tools
**Language:** English

## Short description (manifest `description`, max 132 chars)
Unlimited speed-dial groups, search plus Claude, ChatGPT and Gemini prompts with images, world clocks, Night and Day themes.

## Detailed description
Gold Dial is a new tab page for people who keep a lot of sites at hand: unlimited speed-dial links in groups, one bar for search and AI chats, world clocks, and a graphite-and-gold look you can recolor.

★ UNLIMITED LINKS IN GROUPS
No limit on the number of sites. Group them by topic, drag icons between groups, reorder groups, and give each group one column or the full width. Every group has its own "+ Add new" button next to its title.

★ ONE BAR FOR SEARCH AND AI
Pick Google, Google AI Mode, Perplexity or YouTube, or add your own engine. Type a prompt, or paste a screenshot, and send it to Claude, ChatGPT or Gemini. You need to be logged in to those sites. Your prompt goes straight to the site you chose and nowhere else.

★ CLOCKS
A large local clock in 24-hour time plus up to six world clocks. Choose cities from the presets or any time zone.

★ NIGHT, DAY OR FOLLOW YOUR SYSTEM
Graphite and gold at night, graphite on light grey by day, or let your system decide. Set your own accent, background, panel and text colors, pick from 14 fonts, and adjust icon size, spacing, columns and page width live in Settings.

★ CRISP ICONS
High-resolution site icons with a fallback to Chrome's own, or upload an icon for any link.

★ EASY TO MOVE IN
Import your most visited sites (only when you click the button), a Chrome bookmarks export, or the export of another speed dial. Back up or restore everything as JSON.

★ PRIVATE
No account, no analytics, no ads. Everything stays in your browser.

A fresh install starts with one Favorites group: tacteros.com (the developer's own project), Instagram, X, TikTok, Gmail and YouTube. Remove or change any of them.

Support and source code: https://github.com/Demiurg-Tools/gold-dial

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

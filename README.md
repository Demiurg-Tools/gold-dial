# Gold Dial

[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-Gold%20Dial-f0c04f?logo=googlechrome&logoColor=white&labelColor=1a1d24)](https://chromewebstore.google.com/detail/gold-dial/lokifofoafmnmkkcbnikfmeefdpkckbb) [![CI](https://github.com/Demiurg-Tools/gold-dial/actions/workflows/ci.yml/badge.svg)](https://github.com/Demiurg-Tools/gold-dial/actions/workflows/ci.yml)

![Gold Dial](store/screenshots/1-main.png)

A fast, offline-friendly Chrome new tab page in graphite and gold.

- **Unlimited speed-dial links**, organised into groups that you can drag between and reorder
- **Search bar** with switchable engines (Google, Google AI Mode, Perplexity, YouTube — add your own with `%s` URLs)
- **AI chat shortcuts**: type a prompt (or paste/drop an image) and send it to Claude, ChatGPT or Gemini, if you are logged in there
- **High-resolution site icons**, custom icons per link, light/dark circle behind logos
- **Clocks**: big local time (24h) plus world clocks (LA, NY, London, Kyiv, Dubai by default — edit in Settings)
- **Themes and colors**: Night (graphite + gold), Day (graphite on light grey) or follow the system; pick your own accent, background, panel and text colors. Optional matching Chrome browser theme in `theme/`
- **Layout controls**: columns, per-group width (including full width), icon size, spacing, 14 fonts + weight
- **Backup**: export / import everything as JSON
- **Switching from another speed dial?** Import a bookmarks export (HTML from Chrome's Bookmark manager) or a JSON export of another speed dial extension — folders become groups
- No accounts, no analytics. Data stays in `chrome.storage.local` ([privacy policy](PRIVACY.md))

## Install
**Chrome Web Store:** [Gold Dial](https://chromewebstore.google.com/detail/gold-dial/lokifofoafmnmkkcbnikfmeefdpkckbb) — click *Add to Chrome*.

**From source / archive:** Download the latest archive from [Releases](../../releases/latest) (or `releases/` in this repo), unzip, open `chrome://extensions`, enable **Developer mode**, **Load unpacked**. Details and troubleshooting: [docs/INSTALL.md](docs/INSTALL.md). Publishing to the Chrome Web Store: [docs/PUBLISHING.md](docs/PUBLISHING.md).

## Repository layout
| Path | What |
|---|---|
| `extension/` | the Chrome extension (Manifest V3, no build step, no dependencies) |
| `theme/` | optional graphite and gold Chrome browser theme (separate package) |
| `releases/` | ready-to-install `gold-dial-<version>.zip` archives |
| `scripts/check.py`, `scripts/package.py` | static checks / reproducible packaging |
| `tests/smoke.py` | Playwright end-to-end smoke test |
| `.github/workflows/` | CI (checks + smoke test) and tag-triggered releases |
| `docs/`, `store/` | install guide; optional Chrome Web Store listing text and images |

## Development
See [CONTRIBUTING.md](CONTRIBUTING.md). Short version: `python3 scripts/check.py && python3 tests/smoke.py`.

## Notes
- Chrome shows its own footer on extension-provided new tab pages; it can be hidden by the user (right-click the footer).
- The "Import sites" button only reads the most-visited list of the profile the extension runs in, and only when clicked.
- Fonts: Manrope, Inter, Montserrat, Space Grotesk, Outfit, JetBrains Mono, Playfair Display and Cinzel are bundled (SIL OFL 1.1, see `extension/fonts/LICENSES.md`); Verdana, Tahoma, Trebuchet MS, Georgia etc. come from the user's system.

## License
MIT — see [LICENSE](LICENSE).

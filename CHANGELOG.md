# Changelog

## 1.3.3
- New short description (manifest) and a rewritten store description

## 1.3.2
- "+ Add new" button moved next to each group title (frees a slot in every row); empty groups show "No links yet"
- All corner radii are now 4 px
- Fresh installs: a single Favorites group with six links (Tacteros, Instagram, X, TikTok, Gmail, YouTube) instead of the long preset list; theme follows the system by default (existing users keep their settings)
- Clock blocks (world clocks, main clock) use the normal border instead of a gold one

## 1.3.1
- Day theme is now graphite on light grey (no gold); gold stays in Night and can be picked as a custom accent

## 1.3.0
- Themes: Night, Day and Follow system (no flash of the wrong theme on load)
- Custom colors (accent, background, panels, text), separately for Night and Day
- Settings reorganised into tabs: Appearance, Colors, Search & clocks, Data
- Data buttons share the row evenly; Data tab explains what each import reads
- New separate package `gold-dial-theme`: graphite and gold Chrome browser theme (frame, tabs, toolbar, omnibox)

## 1.2.0
- Top row redesigned: world clocks and local clock are identical, equal-size blocks aligned with the edges of the link groups, symmetric around the search column
- Full city names; ✎ button on the world clocks opens an editor (up to 6 cities, presets or any time zone)
- The search box is no longer focused on page load

## 1.1.0
- Local clock (24h) plus world clocks (default: LA, NY, London, Kyiv, Dubai), editable in Settings
- 14 fonts (8 bundled variable fonts + system fonts) and a font-weight selector
- Import from other speed dials: bookmarks HTML or generic JSON exports (folders become groups)
- Per-group width (1 column … full width), up to 6 columns, full-screen page width
- Repository checks: `scripts/check.py`, Playwright smoke test, GitHub Actions CI and release workflow

## 1.0.0
- Initial public version: speed dial groups, drag and drop, search engines, AI chat hand-off (text + image),
  high-resolution icons, appearance settings, backup/restore

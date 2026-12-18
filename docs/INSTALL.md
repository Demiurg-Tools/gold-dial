# Install Gold Dial

## From a release archive (easiest)
1. Download `gold-dial-<version>.zip` from the [Releases page](../../releases/latest) (or from the `releases/` folder of this repository).
2. Unzip it into a folder you will keep (Chrome loads the extension from there — don't delete the folder).
3. Open `chrome://extensions` and switch **Developer mode** on (top right).
4. Click **Load unpacked** and select the unzipped folder.
5. Open a new tab.

## From source
```bash
git clone https://github.com/Demiurg-Tools/gold-dial.git
```
Then do steps 3–5 above and pick the `extension/` folder.

## Matching Chrome theme (optional)
A normal extension cannot recolor Chrome's own window, tabs or menus, but a *theme* can, and it must be a separate package.
1. Download `gold-dial-theme-<version>.zip` from Releases, unzip it.
2. `chrome://extensions` → Developer mode → **Load unpacked** → pick the unzipped folder.
3. To go back: Chrome Settings → Appearance → *Reset to default* next to Theme.

Installing it replaces your current Chrome theme. Native context menus and dialogs follow your operating system and can't be themed by Chrome themes. (Chrome's own *Customize Chrome* panel on the new tab page can also pick a color theme.)

## Updating
Replace the folder contents with the new version and click the reload icon on the extension's card in `chrome://extensions`. Your links and settings are kept (they live in the browser, not in the folder).

## Moving from another speed dial
- **Google's new tab shortcuts / most visited:** on first run click *Most visited*, or Settings → *Import sites*.
- **Bookmarks or another speed dial extension:** export to HTML (Chrome: ⋮ → Bookmarks → Bookmark manager → ⋮ → *Export bookmarks*) or JSON, then Settings → *Import file*. Folders become groups.

## AI chats
Pick Claude, ChatGPT or Gemini in the search bar, type a prompt (or paste / drop an image) and press Enter. You must be logged in on that site. Turn off *Auto-send* in Settings if you want to review the prompt first.

## Troubleshooting
- *"Disable developer mode extensions" notice on startup:* Chrome shows this for every unpacked extension. Dismiss it (or publish through the Chrome Web Store, which needs a one-time developer fee).
- *Chrome's footer at the bottom of the tab:* it is Chrome's own UI for extension new-tab pages; right-click it to hide it.
- *Icons look blurry or are missing:* use the ✎ Edit button on the link and upload a custom icon.

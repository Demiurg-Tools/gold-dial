# Publishing to the Chrome Web Store

One-time setup, then each release is an upload.

## One time
1. Sign in with a Google account you want to publish under and open the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole).
2. Pay the one-time registration fee (US$5) and verify the account.
3. In the account settings choose whether you publish as a *trader* or *non-trader*. In the EU, trader accounts show a public contact address, phone and email on the listing, so decide this first.
4. The repository must be **public**: the privacy policy link points to `PRIVACY.md` on GitHub.

## Each release
1. Bump `version` in `extension/manifest.json` (the store rejects an upload with the same or lower version), update `CHANGELOG.md`.
2. `python3 scripts/check.py && python3 tests/smoke.py`, then `python3 scripts/package.py`.
3. Dashboard → *Add new item* (first time) or the item → *Package* → *Upload new package*: `releases/gold-dial-<version>.zip`.
4. First time only, fill the tabs using `store/listing.md`:
   - **Store listing:** detailed description, category Productivity, language English, icon, screenshots from `store/screenshots/` (1280×800), small promo tile `store/promo-small-440x280.png`.
   - **Privacy:** single purpose, permission justifications, "no remote code", data usage answers and the privacy policy URL — all in `store/listing.md`.
   - **Distribution:** public, all regions (or choose Unlisted if you want only people with the link).
5. *Submit for review.* New-tab extensions are reviewed more carefully; expect from a few days to a couple of weeks for the first approval. Later updates are usually quicker.
6. After approval, put the store link in `README.md`.

## Browser theme
`theme/` is a separate package type. It can be published as its own item (upload `releases/gold-dial-theme-<version>.zip`) or just distributed from GitHub Releases.

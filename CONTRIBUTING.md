# Contributing

```bash
python3 scripts/check.py          # static checks (needs node for the JS syntax check)
pip install playwright && playwright install chromium
python3 tests/smoke.py            # end-to-end smoke test in headless Chromium
python3 scripts/package.py        # rebuild releases/gold-dial-<version>.zip
```
Rules of the road:
- The UI is English only.
- Never commit personal links, accounts or API keys; defaults in `extension/newtab.js` must stay generic.
- When you change anything in `extension/`, bump `version` in `extension/manifest.json`, add a line to `CHANGELOG.md`, run `scripts/package.py` and commit the new archive in `releases/` (CI fails if the archive and the sources differ).
- Release: tag `vX.Y.Z` (must equal the manifest version) and push the tag; the Release workflow publishes the archive.

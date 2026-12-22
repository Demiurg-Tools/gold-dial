#!/usr/bin/env python3
"""End-to-end smoke test: loads extension/newtab.html in headless Chromium with a stubbed chrome.* API.
Usage: pip install playwright && playwright install chromium && python3 tests/smoke.py
Set CHROME_PATH to use an existing Chrome/Chromium binary."""
import asyncio, os, pathlib, re, sys
from playwright.async_api import async_playwright

PAGE = pathlib.Path(__file__).resolve().parent.parent / "extension" / "newtab.html"
STUB = """
const store = {};
window.chrome = { runtime: { getURL: p => 'https://stub.local' + p, id: 'x' },
  storage: { local: { get: async k => { const o = {}; (Array.isArray(k) ? k : [k]).forEach(x => { if (x in store) o[x] = store[x]; }); return o; },
                      set: async o => Object.assign(store, o), remove: async () => {} } },
  topSites: { get: async () => [{ url: 'https://example.org/a', title: '(2) Example - Home' }, { url: 'https://www.youtube.com/x', title: 'YouTube' }] } };
"""
BOOKMARKS = '<!DOCTYPE NETSCAPE-Bookmark-file-1><DL><p><DT><H3>Work stuff</H3><DL><p><DT><A HREF="https://example.com/a">Example A</A><DT><A HREF="https://www.youtube.com/">YouTube</A></DL><p><DT><A HREF="https://loose.example/">Loose</A></DL><p>'
OTHER_JSON = '{"dials":[{"name":"Music","items":[{"title":"Spot","url":"https://open.spotify.com/"}]}]}'
fails = []
def check(name, cond, extra=""):
    print(("ok   " if cond else "FAIL ") + name + (f"  {extra}" if extra and not cond else ""))
    if not cond: fails.append(name)

async def main():
    async with async_playwright() as p:
        kw = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
        b = await p.chromium.launch(args=["--no-sandbox"], **kw)
        pg = await b.new_page(viewport={"width": 1400, "height": 900})
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        async def nope(r): await r.fulfill(status=404)
        await pg.route("https://stub.local/**", nope); await pg.route("https://t1.gstatic.com/**", nope)
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.emulate_media(color_scheme="dark")
        await pg.add_init_script(STUB)
        await pg.goto(PAGE.as_uri()); await pg.wait_for_timeout(500)

        titles = await pg.evaluate("[...document.querySelectorAll('.group .title')].map(x => x.textContent)")
        check("default: one Favorites group", titles == ["Favorites"], titles)
        names6 = await pg.evaluate("[...document.querySelectorAll('.group .tile[data-id] .name')].map(x => x.textContent)")
        check("default favorites are the six short-list sites", names6 == ["Tacteros", "Instagram", "X", "TikTok", "Gmail", "YouTube"], names6)
        th0 = await pg.evaluate("data.ui.theme")
        check("default theme follows the system", th0 == "system", th0)
        await pg.evaluate("""data.groups.push({id:'t1',title:'Dev',links:[{id:'t1a',title:'A',url:'https://a.test'},{id:'t1b',title:'B',url:'https://b.test'}]},{id:'t2',title:'AI',links:[{id:'t2a',title:'C',url:'https://c.test'}]}); render()""")
        await pg.wait_for_timeout(150)
        first = await pg.evaluate("document.querySelector('.group .tile[data-id] .name').textContent")
        check("Tacteros is the first favorite", first == "Tacteros", first)
        t = await pg.evaluate("document.querySelector('#time').textContent")
        check("clock shows 24h time", bool(re.fullmatch(r"\d\d:\d\d", t)), t)
        w = await pg.evaluate("[...document.querySelectorAll('#worldList .t')].map(x => x.textContent)")
        check("5 world clocks", len(w) == 5 and all(re.fullmatch(r"\d\d:\d\d", x) for x in w), w)
        names = await pg.evaluate("[...document.querySelectorAll('#worldList .l')].map(x => x.textContent)")
        check("world clock cities are spelled out", names == ["Los Angeles", "New York", "London", "Kyiv", "Dubai"], names)
        check("search box is not focused on load", await pg.evaluate("document.activeElement !== document.querySelector('#q')"))
        r = await pg.evaluate("""(() => { const q = s => document.querySelector(s).getBoundingClientRect();
          const w = q('#world'), c = q('#clock'), s = q('#searchForm'), g = q('#groups'); return {w, c, s, g}; })()""")
        w, c, s, g = r["w"], r["c"], r["s"], r["g"]
        check("side blocks have equal size", abs(w["width"] - c["width"]) < 1 and abs(w["height"] - c["height"]) < 1, (w["width"], c["width"], w["height"], c["height"]))
        check("side blocks align with the groups edges", abs(w["left"] - g["left"]) < 1.5 and abs(c["right"] - g["right"]) < 1.5, (w["left"], g["left"], c["right"], g["right"]))
        check("equal gaps to the search column", abs((s["left"] - w["right"]) - (c["left"] - s["right"])) < 1.5, (s["left"] - w["right"], c["left"] - s["right"]))
        check("side blocks are as tall as the engines bar + search box", abs(w["height"] - (await pg.evaluate("document.querySelector('.box').getBoundingClientRect().bottom - document.querySelector('#engines').getBoundingClientRect().top"))) < 2)
        check("first-run import bar visible", await pg.evaluate("!document.querySelector('#importBar').hidden"))

        await pg.click("#ibYes"); await pg.wait_for_timeout(300)
        imp = await pg.evaluate("data.groups.find(g => g.title === 'Imported')?.links.map(l => l.title)")
        check("top-sites import dedupes and cleans titles", imp == ["Example"], imp)

        await pg.click(".group .addbtn"); await pg.fill("#lTitle", "Enter Test"); await pg.fill("#lUrl", "enter.test"); await pg.press("#lUrl", "Enter")
        await pg.wait_for_timeout(200)
        saved = await pg.evaluate("[document.querySelector('#linkDlg').open, [...document.querySelectorAll('.name')].some(n => n.textContent === 'Enter Test')]")
        check("Enter saves the link dialog", saved == [False, True], saved)

        for name, mime, body in [("bm.html", "text/html", BOOKMARKS), ("other.json", "application/json", OTHER_JSON)]:
            await pg.set_input_files("#importFile", files=[{"name": name, "mimeType": mime, "buffer": body.encode()}]); await pg.wait_for_timeout(250)
        g = await pg.evaluate("Object.fromEntries(data.groups.map(g => [g.title, g.links.map(l => l.title)]))")
        check("bookmarks HTML import (folders -> groups, dupes skipped)", g.get("Work stuff") == ["Example A"] and g.get("Imported", [])[-1:] == ["Loose"], g)
        check("generic JSON import", g.get("Music") == ["Spot"], g)
        backup = await pg.evaluate("JSON.stringify(data)")
        await pg.set_input_files("#importFile", files=[{"name": "b.json", "mimeType": "application/json", "buffer": backup.encode()}]); await pg.wait_for_timeout(250)
        check("own backup restores", await pg.evaluate("data.groups.length") == len(g))

        await pg.hover("#world"); await pg.click("#worldEdit")
        await pg.select_option("#wPreset", label="Tokyo")
        await pg.fill("#wRows .wrow:first-child .wl", "LA home")
        await pg.click("#wRows .wrow:nth-child(2) button")          # remove New York
        await pg.press("#wRows .wrow:first-child .wl", "Enter")
        await pg.wait_for_timeout(200)
        wc = await pg.evaluate("data.world.map(x => x.label)")
        check("world clock editor: rename, remove, add preset, Enter saves", wc == ["LA home", "London", "Kyiv", "Dubai", "Tokyo"], wc)
        tx = await pg.evaluate("[...document.querySelectorAll('#worldList .l')].map(x => x.textContent)")
        check("world clocks re-render after editing", tx == wc, tx)

        await pg.click("#settingsBtn")
        await pg.click('#settingsTabs [data-tab=data]')
        bs = await pg.evaluate("[...document.querySelectorAll('.spanel[data-panel=data] .row button')].map(b => b.getBoundingClientRect()).map(r => [r.left, r.right, r.width])")
        row = await pg.evaluate("(r => [r.left, r.right])(document.querySelector('.spanel[data-panel=data] .row').getBoundingClientRect())")
        check("Data buttons: equal width, fill the row", len(bs) == 3 and max(b[2] for b in bs) - min(b[2] for b in bs) < 1 and abs(bs[0][0] - row[0]) < 1 and abs(bs[2][1] - row[1]) < 1, (bs, row))
        await pg.click('#settingsTabs [data-tab=colors]')
        await pg.select_option("#s_theme", "light")
        th = await pg.evaluate("[document.documentElement.dataset.theme, getComputedStyle(document.body).backgroundColor, getComputedStyle(document.documentElement).getPropertyValue('--bg')]")
        check("Day theme applies", th[0] == "light" and th[2].strip() == "#e3e4e8", th)
        await pg.fill("#k_accent", "#2255cc")
        ac = await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--gold').trim()")
        check("custom accent color applies live", ac == "#2255cc", ac)
        await pg.emulate_media(color_scheme="light")
        await pg.select_option("#s_theme", "system")
        await pg.wait_for_timeout(250)
        sysm = await pg.evaluate("document.documentElement.dataset.theme")
        await pg.emulate_media(color_scheme="dark")
        await pg.wait_for_timeout(300)
        sysd = await pg.evaluate("document.documentElement.dataset.theme")
        check("Follow system switches with the OS setting", (sysm, sysd) == ("light", "dark"), (sysm, sysd))
        await pg.click('#settingsTabs [data-tab=look]')
        await pg.select_option("#s_font", "inter"); await pg.select_option("#s_fontWeight", "500")
        css = await pg.evaluate("[getComputedStyle(document.documentElement).getPropertyValue('--ff'), getComputedStyle(document.documentElement).getPropertyValue('--fw')]")
        check("font + weight apply live", "Inter" in css[0] and css[1].strip() == "500", css)
        await pg.click("#settingsDlg [data-close]"); await pg.wait_for_timeout(150)
        css = await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--ff')")
        check("Cancel reverts the font", "Verdana" in css, css)
        reverted = await pg.evaluate("[document.documentElement.dataset.theme, getComputedStyle(document.documentElement).getPropertyValue('--gold').trim()]")
        check("Cancel reverts theme and colors", reverted == ["dark", "#f0c04f"], reverted)

        # drag a tile into another group, then reorder groups
        src = pg.locator(".group").nth(0).locator(".tile[data-id]").first; dst = pg.locator(".group").nth(1)
        before = await pg.evaluate("data.groups.map(g => g.links.length)")
        await src.drag_to(dst); await pg.wait_for_timeout(250)
        after = await pg.evaluate("data.groups.map(g => g.links.length)")
        check("tile moves between groups", after[0] == before[0] - 1 and after[1] == before[1] + 1, [before, after])
        await pg.locator(".group").nth(2).locator(".handle").drag_to(pg.locator(".group").nth(0)); await pg.wait_for_timeout(250)
        order = await pg.evaluate("[...document.querySelectorAll('.group .title')].map(x => x.textContent)")
        check("groups reorder", order[0] == "AI", order)

        check("no page errors", not errors, errors)
        await b.close()
    sys.exit(1 if fails else 0)
asyncio.run(main())

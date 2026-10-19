// node shot_el.mjs <url> <out.png> <selector> [width] [light|dark] — one element at reduced motion (its final frame).
// Prints the element's box, the page's scroll width and any console errors, so a figure is checked by reading, not by eye.
const { chromium } = await import(new globalThis.URL("../../gabe-docsite/tools/_playwright.mjs", import.meta.url).href)
  .catch(() => import(`${process.env.HOME}/.claude/skills/gabe-docsite/tools/_playwright.mjs`))   // the suite's sibling path, else the installed suite
const [url, out, sel, w = "1280", scheme = "light"] = process.argv.slice(2)
if (!url || !out || !sel) { console.error("usage: node shot_el.mjs <url> <out.png> <selector> [width] [light|dark]"); process.exit(2) }
const b = await chromium.launch()
const p = await (await b.newContext({ viewport: { width: +w, height: 900 }, colorScheme: scheme, reducedMotion: "reduce" })).newPage()
const errs = []; p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => m.type() === "error" && errs.push(m.text()))
await p.goto(url); await p.waitForTimeout(500)
const el = p.locator(sel).first(); await el.screenshot({ path: out })
const box = await el.boundingBox()
console.log(JSON.stringify({ box, errs, scrollW: await p.evaluate(() => document.documentElement.scrollWidth) }))
await b.close()

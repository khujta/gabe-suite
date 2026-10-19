// node check_hub.mjs <index.html> <out-dir> — the hub frame at desk-light, desk-dark and phone width.
// Asserts: no text under 12px and no sideways scroll on the landing; a card and a nav item per page in window.__HUB;
// a deep link (#<flow>/findings) loads the page into the stage and lights its nav item; on a phone the Pages sheet
// opens, closes on Escape and returns focus; a nav click routes; the brand returns to the landing; no console errors.
// Screenshots land in <out-dir>. Exit 0 when every check holds, 1 otherwise.
import { pathToFileURL } from "node:url"
import { resolve } from "node:path"

const { chromium } = await import(new globalThis.URL("../../gabe-docsite/tools/_playwright.mjs", import.meta.url).href)
  .catch(() => import(`${process.env.HOME}/.claude/skills/gabe-docsite/tools/_playwright.mjs`))   // the suite's sibling path, else the installed suite
const [index, OUT] = process.argv.slice(2)
if (!index || !OUT) { console.error("usage: node check_hub.mjs <index.html> <out-dir>"); process.exit(2) }
const HUB = pathToFileURL(resolve(index)).href

let pass = 0, fail = 0
const ok = (cond, what) => { cond ? pass++ : fail++; console.log(`${cond ? "ok  " : "FAIL"}  ${what}`) }
const errs = []
const minFont = (p) => p.evaluate(() => {
  let min = 99, at = ""
  for (const el of document.querySelectorAll("body *")) {
    if (!el.childNodes.length || el.closest("iframe")) continue
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    if (!own || el.offsetParent === null) continue
    const fs = parseFloat(getComputedStyle(el).fontSize)
    if (fs < min) { min = fs; at = el.className || el.tagName }
  }
  return { min, at, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth }
})

const b = await chromium.launch()
for (const [name, opts] of [["desk-light", { viewport: { width: 1360, height: 860 }, colorScheme: "light" }],
                            ["desk-dark", { viewport: { width: 1360, height: 860 }, colorScheme: "dark" }],
                            ["phone", { viewport: { width: 390, height: 844 }, colorScheme: "light" }]]) {
  const ctx = await b.newContext(opts)
  const p = await ctx.newPage()
  p.on("console", (m) => m.type() === "error" && errs.push(`${name}: ${m.text()}`))
  p.on("pageerror", (e) => errs.push(`${name}: ${e.message}`))
  await p.goto(HUB)
  const pages = await p.evaluate(() => (window.__HUB?.groups || []).flatMap((g) => g.pages))
  const flows = pages.filter((x) => !["overview", "yardstick"].includes(x.slug) && x.built)
  ok(pages.length > 0, `${name}: window.__HUB lists ${pages.length} pages`)
  const f = await minFont(p)
  ok(f.min >= 12, `${name}: landing text floor ${f.min}px (smallest at ${f.at})`)
  ok(f.overflow <= 0, `${name}: landing has no sideways scroll (${f.overflow}px)`)
  const cards = await p.locator(".card").count(), nav = await p.locator(".navitem[data-slug]").count()
  ok(cards === pages.length && nav === pages.length, `${name}: ${cards} cards and ${nav} nav items for ${pages.length} pages`)
  await p.screenshot({ path: `${OUT}/hub-${name}-landing.png` })
  if (name === "desk-dark" || !flows.length) { await ctx.close(); continue }

  const first = flows[0], last = flows[flows.length - 1]
  await p.goto(`${HUB}#${first.slug}/findings`)
  await p.waitForTimeout(1500)
  const st = await p.evaluate(() => ({
    src: document.getElementById("page").getAttribute("src"),
    on: document.querySelector(".navitem.on")?.getAttribute("data-slug"),
    homeHidden: document.getElementById("home").hidden,
  }))
  ok(st.src?.startsWith(first.file) && st.on === first.slug && st.homeHidden, `${name}: #${first.slug}/findings loads ${st.src} and lights ${st.on}`)
  const h1 = await p.frameLocator("#page").locator("h1").first().textContent({ timeout: 10000 }).catch(() => "")
  ok(!!h1.trim(), `${name}: the staged page renders its title (${h1.trim().slice(0, 60)})`)
  await p.screenshot({ path: `${OUT}/hub-${name}-page.png` })
  if (name === "phone") {
    await p.click("#navbtn"); await p.waitForTimeout(200)
    const open = await p.evaluate(() => document.getElementById("navbtn").getAttribute("aria-expanded"))
    ok(open === "true", `${name}: the Pages button opens the sheet`)
    await p.screenshot({ path: `${OUT}/hub-${name}-sheet.png` })
    await p.keyboard.press("Escape"); await p.waitForTimeout(100)
    const shut = await p.evaluate(() => [document.getElementById("navbtn").getAttribute("aria-expanded"), document.activeElement.id])
    ok(shut[0] === "false" && shut[1] === "navbtn", `${name}: Escape closes the sheet and returns focus (${shut})`)
    await p.click("#navbtn"); await p.waitForTimeout(200)
  }
  await p.click(`.navitem[data-slug="${last.slug}"]`)
  await p.waitForTimeout(1200)
  const hop = await p.evaluate(() => [location.hash, document.getElementById("page").getAttribute("src")])
  ok(hop[0] === `#${last.slug}` && hop[1]?.startsWith(last.file), `${name}: the ${last.slug} nav item routes (${hop})`)
  await p.click(".brand"); await p.waitForTimeout(300)
  const home = await p.evaluate(() => [document.getElementById("home").hidden, document.getElementById("stage").hidden])
  ok(!home[0] && home[1], `${name}: the brand returns to the landing`)
  await ctx.close()
}
await b.close()
ok(!errs.length, `no console errors${errs.length ? ": " + errs.join(" | ") : ""}`)
console.log(`${fail ? "FAIL" : "PASS"}  hub ${pass}/${pass + fail}`)
process.exit(fail ? 1 : 0)

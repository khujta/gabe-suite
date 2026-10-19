# Capture

`capture.mjs` drives the running app with Playwright to named **states** (the app in a situation) and **fragments** (something one click opens: a menu, a popover, a dialog), and writes what it saw to `<lab-dir>/capture/`. Every block draws from that, so a lab is only as honest as its capture. Examples use the demo app, Tidy.

```
~/.local/bin/heavy node <skill>/tools/capture.mjs <lab-dir> [--only <stateKey>]
node <skill>/tools/scaffold.mjs <lab-dir> --update
```

| Exit | Meaning |
|---|---|
| 0 | captured, and every assertion held |
| 1 | an assertion failed (a skipped state, too few icons): the files are written first, so you can read them. Or a `setup` step failed: nothing is written and the existing capture is untouched |
| 2 | usage, config or browser error, including an `app.url` the browser cannot open (nothing written, the existing capture is untouched) |

`--only <key>` re-captures that state and its fragments and merges them into the existing snapshot; the CSS is rebuilt from that page alone and the assets are kept. Without it the assets folder is rebuilt. The run writes into a scratch folder next to `capture/` and swaps it in only when the browser part finished, then prints the absolute path of the capture folder. The tool never calls `heavy`; wrap it yourself. Run it alone: a browser job never runs beside another.

## Before the first capture

1. **Have the app running where `app.url` points.** `scaffold` writes a minimal `capture.config.json` whose `app.url` is `http://localhost:3000/`: change it to the address of the dev server (start it, read its URL) or to the built app. A built app needs no server: point `app.url` at the built `index.html` with a `file://` URL or a path relative to `capture.config.json` (the demo's is `../app/index.html`). If the built app needs a server (history-API routes), serve its folder with any static server and use that URL. A server that has to stay up is a long-running process: start it in the background and stop it when the capture is done. If the URL does not open, the run exits 2 with `cannot open <url>` and writes nothing.
2. **Playwright must resolve.** The tools look, in order, for `PLAYWRIGHT_DIR` (the folder of an installed `playwright` package, such as `<project>/node_modules/playwright`), a `playwright` package Node finds from the tools folder upward, then the suite's own resolver in the neighbouring `gabe-docsite` skill (`tools/_playwright.mjs`, beside this skill or under `~/.claude/skills/`). When none resolves the tool stops with `Playwright not found` and lists what it tried. To install one, in any scratch folder run `npm init -y && npm i playwright && npx playwright install chromium`, then `export PLAYWRIGHT_DIR=<that folder>/node_modules/playwright`. Only `capture` and `check` need it.
3. **Wrap the run in `~/.local/bin/heavy`** where it exists (a shared lock, so two browser jobs never overlap): `~/.local/bin/heavy node <skill>/tools/capture.mjs <lab-dir>`. Where it does not exist, run the tool alone.
4. **Trim the config to what the app needs.** The generated file holds `app.url`, `attr` and one state `typical` (a `goto /`). The full reference is `templates/capture.config.example.json`; copy a section from it (a login `setup`, fragments, `regionRoots`) only when the app needs it. Its login example sits in `_setup_example`, not in `setup`, so an untouched config never fails on a missing hook.

## Output

| File | Holds |
|---|---|
| `capture/snapshot.js` | `window.LAB_SNAP`: the states, fragments, tokens, icons, stamp and `skipped` list |
| `capture/snapshot.css` | the app's CSS, rewritten (below) |
| `capture/fonts.css` | `@import` of cross-origin font stylesheets and every `@font-face` |
| `capture/assets/` | images, fonts and svgs the markup and CSS point at, named `<base>-<hash8>.<ext>` |

Never edit them; rerun the capture. `snapshot.js` has this shape:

```js
window.LAB_SNAP = {
  app, captured_at, sha /* string|null */, dirty /* bool */, spec_hash /* 8 hex of the parsed config */,
  attr,                            // the attribute name the capture used (the kit follows it)
  viewport: { width, height },
  mode,                            // document.compatMode of the first captured state: "CSS1Compat" (standards) or "BackCompat" (quirks)
  html: { cls, style, attrs },     // attrs: every <html> attribute except class and style (lang, data-theme, ...)
  body: { cls, style, attrs },     // the same for <body>
  tokens: { font, heading, bg, fg, muted, surface, border, accent, accentFg, radius, mono },   // all eleven, computed strings
  fonts: ["https://..."],
  icons: { "bell": "<svg inner>", "wide": { vb: "0 0 20 20", d: "<inner>" } },
  states: { "<key>": { label, tags: {}, html } },
  frags: { "<key>": { label, state, kind: "overlay"|"swap", anchored, region, trigger, triggerRect, html } },
  skipped: ["<key>: reason"]
};
```

`html` and `body` and the tokens come from the first captured state. The page writes `html.attrs` and `body.attrs` onto the Today wrappers so rules like `html[data-theme=dark]` still match. `spec_hash` lets the tools notice a capture older than its config: `scaffold --update` prints `warning: capture is older than capture.config.json — rerun capture` and `check` prints the same as a `note:` (neither fails; the hash is of the parsed JSON, so whitespace edits do not count, any key edit does). A `mode` of `BackCompat` (the app's page has no `<!doctype html>`) makes `capture`, `scaffold --update` and `check` each print a note that the lab draws the app in standards mode; a capture made before `mode` existed prints nothing.

## `capture.config.json`

Only `app.url` and `states` are required. Unknown keys are ignored, so a key such as `_doc` works as a comment. `scaffold` writes a minimal file (`app.url`, `attr`, one state). `templates/capture.config.example.json` is the reference, with a note on each key it shows: copy sections from it rather than running it as it is. `examples/demo/lab/capture.config.json` is a working small one.

| Key | Default | Meaning |
|---|---|---|
| `app.name` | the lab dir name | name in the stamp |
| `app.url` | required | an http(s) URL, a `file://` URL, or a path **relative to this file** (it may carry `#hash` or `?query` and must exist) |
| `app.dir` | the app file's folder (file apps), none for http | where git is asked for the commit and dirty flag |
| `app.git` | true | `false`: sha null, dirty false (a stable fixture) |
| `app.storageState` | none | a Playwright storage-state file (a logged-in session), relative to this file |
| `attr` | `"data-testid"` | the attribute the app marks its parts with. In a selector, `@name` means `[attr="name"]` and `@name*` means `[attr^="name"]`. It must be an attribute name (letters, digits, `- _ : .`) and not `class` or `style`, or the run exits 2. It is written to `snapshot.js` and the lab follows it (see `config.md`) |
| `viewport` | 1440 x 900 | one viewport per capture; `@media` is frozen at its width |
| `colorScheme`, `locale`, `timezone` | `light`, `en-US`, `UTC` | browser context |
| `timeoutMs` | 10000 | default wait for steps and a fragment's `shows` |
| `root` | `"body"` | what a state serialises: a CSS selector (all matches joined) or `body` (all its children but scripts and `ignoreAdded`). A state may set its own. Use the app's mount element (Tidy: `#app`) to keep portals and toasts out |
| `ignoreAdded` | toast container, notifications region | selectors removed from every copy and not counted as an opened fragment layer |
| `anchoredSelector` | popper wrappers of common UI kits | an added layer that matches or contains it is `anchored: true` (positioned against its trigger). Tidy: `.pop-anchor` |
| `regionRoots` | `[]` | regions an inline popover or tab replaces wholesale. A fragment with no added layer whose `shows` sits inside one is kind `swap` and holds that region's markup. Tidy: `@topbar @task-list @task-card` |
| `inject` | `[]` | `[{selector, value, attr?}]` sets the attribute (default `attr`, validated the same way) on live elements, `{i}` being the match's index. For apps with no test hooks; it changes the live page only. The rules run as the page loads and whenever it changes, after every `goto` and `reload` step, and before any step that names an `@name`, so an injected `@name` works in steps as well as in `trigger`, `shows`, `regionRoots` and blocks |
| `privacy.redact` | `[]` | rules run on the copy before it is written (below) |
| `tokens` | `{}` | a selector per look token (`heading` included); without one the capture guesses (see Tokens) |
| `icons` | none | `{selector, nameFrom}` to harvest the app's icons (below) |
| `css.freezeMedia`, `css.remToPx` | true, true | see CSS rewriting |
| `css.exclude` | `[]` | CSS selectors; a `<style>` or `<link>` that matches one is left out of `snapshot.css` (`@name` allowed). For styles a script injects at run time with a random id (see CSS rewriting) |
| `settle` | mouse parked at 5,5; wait for toast containers to go (3000 ms); `delayMs` 400; `fragmentDelayMs` 350 | how the page is made still before a read |
| `setup` | `[]` | steps run once after the first page load. A step that fails stops the run: exit 1, nothing written |
| `states` | required | the states |
| `fragments` | `[]` | the fragments |
| `assert` | every state and fragment listed, none skipped | what the run must have produced (see Assertions) |

The capture folder is always `<lab-dir>/capture/`. A config that still has an `out` key exits 2: remove the key.

### States

```json
{ "key": "empty", "label": "Nothing to do: no tasks", "tags": { "tasks": "0" },
  "steps": [{ "goto": "#empty" }, { "wait": "@list-empty" }] }
```

`key` matches `^[a-z0-9][a-z0-9.-]*$` and is what blocks list in `states`. `label` is what the owner reads in the Preview row. `tags` are free key/value notes. `steps` run from wherever the page was left, so start with a `goto` for a clean state. `ready` is an optional selector that must be visible before the read. Capture every situation the owner has to judge, not only the normal one: empty, loading, failed, a long text, missing data. If the app can only reach a situation with test data, seed it with a hook; if it cannot reach it at all, derive it in the block (`base` + `derive`) and say so.

### Fragments

```json
{ "key": "user-menu", "label": "User menu (opens under the avatar)", "state": "typical",
  "trigger": "@avatar", "shows": "@user-menu",
  "open": [{ "click": "@avatar" }], "close": "escape" }
```

A fragment is captured right after its `state`, from that state. The tool marks every `<body>` child present, runs `open` (default: click `trigger`), and waits for `shows` to be visible. Then:

- Layers added to `<body>` that hold `shows` (or any added layer when there is no `shows`) make it **overlay**: `html` is the added layers, plus `anchored` and the trigger's rectangle.
- Otherwise, if `shows` sits inside a `regionRoots` element, it is **swap**: `html` is that region's whole markup, with the open thing in it.
- Neither: the fragment is skipped with the reason.

`close` is `"escape"` (default) or a list of steps. `anchored: true|false` overrides the guess; `timeoutMs` overrides the wait. A block reads an overlay with `LAB.doc(key)` (only the added layer) or `LAB.docWith(stateKey, fragKey)` (the state with it open).

### Steps

One object per step. `"optional": true` ignores a failure; `"timeout": ms` overrides the wait.

| Step | Does |
|---|---|
| `{ "goto": url }` | go to a URL, or `#hash` / path relative to `app.url` |
| `{ "reload": true }` | reload |
| `{ "click": sel }` or `{ "click": { "selector": sel, "position": {x, y} } }` | click |
| `{ "fill": sel, "value": v }` | fill an input |
| `{ "press": key, "on": sel }` | press a key (`on` optional) |
| `{ "hover": sel }` | hover |
| `{ "select": sel, "value": v }` or `"label": l` | pick an option |
| `{ "upload": sel, "file": path }` | set files (path or list, relative to the config) |
| `{ "wait": sel }` | wait until visible |
| `{ "wait": { "selector": sel, "state": s } }` | wait for a state (`attached`, `hidden`, ...) |
| `{ "wait": { "gone": sel } }` | wait until absent |
| `{ "wait": { "count": sel, "n": 8 } }` or `"min": 3` | wait for a count |
| `{ "wait": { "text": sel, "contains": s } }` or `"regex": r` | wait for text |
| `{ "wait": { "fn": js } }` | wait for a JS condition |
| `{ "wait": { "ms": 300 } }` | a pause |
| `{ "eval": js }` | evaluate in the page (an IIFE for statements) |
| `{ "hook": name, "args": {} }` | call an async function from `capture.hooks.mjs` |

Step selectors are Playwright locators (CSS, `@name`, `text=…`); an `@name` made by `inject` resolves in steps too. `trigger`, `shows`, `regionRoots`, `root` and `ready` are read in the page, so they take CSS or `@name` only. **A step that throws marks its state or fragment skipped** (`key: first line of the error`) and the run goes on; a failed state also skips its fragments. That is why `assert` exists.

### Assertions

```json
"assert": { "states": ["typical", "empty", "busy", "error"], "fragments": ["user-menu", "filter-popover"],
            "minFragments": 2, "minIcons": 8, "allowSkipped": false }
```

Checked after the files are written; any failure exits 1. Left out, `states` and `fragments` default to every key the config lists, so a skipped entry fails the run. `allowSkipped` is `false` (any skipped entry fails), `true` (none do) or a list of key prefixes that may be skipped. A skipped state is a finding: say it, do not proceed as if the capture were whole (E3).

## Hooks

`<lab-dir>/capture.hooks.mjs` exports async functions that steps call by name. Each receives `{ page, context, args, config, labDir, appUrl, log }`. A hook that throws marks the state or fragment that ran it skipped (in `setup` it stops the run). `scaffold` does not create the file: copy `templates/capture.hooks.example.mjs` (`login` and `seed` stubs) into the lab folder when a step needs it. A `hook` step with no such file fails with `there is no such file in the lab folder: create it from templates/capture.hooks.example.mjs, or remove the step`.

## An app behind a login

1. Put a `{ "hook": "login" }` step in `setup`, or point `app.storageState` at a saved session.
2. Use a **test account** with sample data, never a real person's. Read credentials from the environment (`process.env.LAB_USER`, `process.env.LAB_PASS`) inside the hook; the hook file holds names of variables, not values.
3. Seed known data with a `seed` hook (a fixture endpoint, a storage write, a file upload) so two captures show the same thing.
4. Never commit a storage-state file, a password or a token. Keep session files outside the lab, or in an ignored path, and say in the report that the login came from the environment.
5. The capture is of the app on the machine that runs it. A capture of a production account is a privacy decision for the owner, not a default.

## Privacy

`privacy.redact` runs on the copy that is written, after the live page was read:

| Rule | Does |
|---|---|
| `{ "selector": "@avatar", "attr": "title", "with": "Account" }` | sets that attribute where it exists |
| `{ "selector": "@user-email", "with": "user@example.com" }` | replaces the element's text |
| `{ "textRegex": "[\\w.+-]+@[\\w-]+\\.[\\w.]+", "flags": "g", "with": "user@example.com", "attrs": ["title"] }` | rewrites matching text nodes and the listed attributes (default `value`, `title`, `aria-label`, `placeholder`, `alt`) |

Redact names, emails, ids and anything else a reader of the lab should not see. After a capture, search `snapshot.js` for a known real value; zero hits is the bar.

Covered and not covered:

- **Covered.** Rules reach the element text and the listed attributes of the copy, and every attribute of `<html>` and `<body>` (a `textRegex` rule applies to all of them; a `{selector, attr, with}` rule applies when the element matches). Attribute names that look like a session, token, secret, password, csrf, api key, credential, bearer or jwt are dropped from `<html>` and `<body>`. A password input and an `autocomplete=cc-*` input never keep their value (the field is drawn empty) and the run prints `WARNING n password input(s) found`.
- **Not covered.** Text no rule matches, `data-*` attributes on inner elements unless a rule's `attrs` lists them, other input values (a filled form carries whatever was typed: use sample text), images and canvases (a `<canvas>` becomes a PNG data URI), and anything inside the stylesheets.

The copy is also made safe to open: scripts, noscript, frames, objects, embeds, `<base>`, `meta http-equiv`, every `on*` attribute and `javascript:` or `vbscript:` URLs are removed at capture, and the lab removes them again from whatever it loads (`LAB.sanitize`), because a lab page opens from disk, where every lab shares one storage.

## Tokens

The look tokens (`font heading bg fg muted surface border accent accentFg radius mono`) are read from computed style and become the `--app-*` values the primitives (`LAB.ui`) draw with, so a variant looks like the app with no CSS of its own. `heading` is the first visible h1 to h3, else the body font; it becomes `--app-heading`, which a block uses for its titles (`font-family: var(--app-heading)`). Without a selector the capture guesses: the first button with a real background is the accent, the first card-like element is the surface. Override a guess with `tokens.<name>` set to a selector (`accent` also feeds `accentFg` and `radius`); override a stored value at the lab with `tokens` in `lab.config.js`.

The run prints every token with the element it came from (`accent rgb(...) <- button.primary "New task"`; `guess:` for a heuristic, `fallback:` with the reason when nothing matched) and warns when `bg`, `muted`, `surface`, `border` or `accent` fell back, when the accent is translucent or equals the background or the surface, when `muted` equals the text colour, or when `border` equals the background. Read that table: an app with no filled button gets a fallback accent, so set `tokens.accent` to a selector, or the values in `lab.config.js` `tokens`. A region with its own palette (a dark bar, a mono face) is not described by the page-level tokens either and needs its own `<block>.css`, so "looks like the app with no CSS of its own" holds for ordinary regions only.

## Icons

`icons: { "selector": "svg[data-icon]", "nameFrom": "attr:data-icon" }` finds the app's inline svgs at every read and stores each one's inner markup under its name (`nameFrom: "class:lucide-"` turns `class="lucide lucide-bell"` into `bell`). The first name wins. An svg whose `viewBox` is not `0 0 24 24` is stored with it. Blocks draw them with `ctx.ic("bell")`, which looks in the block's own icons, then the capture's, then the kit's. If the app draws its icons some other way (a font, a sprite with `<use>`), the harvest finds nothing: register them in the block with `LAB.icons` or add lucide ones with `build-icons.mjs` (see `config.md`).

## CSS rewriting and assets

`snapshot.css` is the app's own CSS read from the page (same-origin sheets, inline `<style>`, adopted sheets; a `<link media>` that does not match is skipped), changed so it can live inside a lab page:

- **Selectors.** `:root` and `html` become `.lab-app-root`; `body` becomes `.lab-app-body`. `html.dark` becomes `.lab-app-root.dark`; `html:not(.x) body` becomes `.lab-app-root:not(.x) .lab-app-body`. Words that only contain `body` (`tbody`, `.body`) are left alone. This is what lets `:root { --brand: … }` and `body { font: … }` still apply to Today.
- **`freezeMedia`** (default on): every `@media` rule that matches at the capture viewport is unwrapped and every other one is dropped, so Today is the same at any lab window width. `@supports` and `@layer` are kept.
- **`remToPx`** (default on): rem lengths become px using the app's root font size, because a shadow tree measures `rem` against the lab page, not the app. `vh` and `vw` are not converted and follow the lab window.
- **Fonts.** `@font-face` rules move to `fonts.css`, which each page links from its head. Cross-origin font stylesheets are `@import`ed there. `local()` sources stay.
- **Assets.** `url()` in CSS, and `src`, `srcset`, `poster`, `data-src` and image/font `href` in the markup, are fetched into `assets/` and relinked as `assets/<name>-<hash>.<ext>`. Cross-origin and `data:` refs are left as written.
- Chrome normalises some values in the serialised CSS (`0` to `0px`, `#hex` to `rgb()`): that is normal.
- **Shorthands that hold `var()`.** Chrome cannot write back a shorthand with `var()` in it once a later longhand overrides part of it (`border: 1px solid var(--line); border-left: 3px …`): the rule comes out as empty longhands and the look is lost. The capture rebuilds such a rule from the sheet's own text (an inline `<style>`, a same-origin sheet, a `<link>` opened from disk), matching the k-th rule with that selector to the k-th in the source. A rule it cannot rebuild (one a script inserted, say) is a `css:` skipped entry that names the selector and fails the capture; allow it with `assert.allowSkipped: ["css"]` only after reading what it loses.
- **Styles a script adds at run time** are read like any other. A library that injects a `<style>` with a random id (a diagram renderer, say) makes two captures of the same page differ by hundreds of lines. Leave such sheets out with `css.exclude`, for example `["style[id^='mermaid-']", "svg[id^='mermaid-'] style"]`; the run logs `css.exclude left out N stylesheet(s)`. Nothing is excluded by default.

The markup copy keeps checkbox and radio state, selected options, textarea text, input values (except password and card fields, see Privacy), `<canvas>` as an image, scroll offsets (`data-lab-st`, `data-lab-sl`) and inline svg; it drops what can run (see Privacy). The copy is made in an inert document, so nothing is fetched twice.

## What the capture cannot hold

State these limits to the owner when they matter, and do not let a block pretend otherwise:

- **Shadow DOM** and **iframes**: not serialised.
- **The top layer** (`<dialog>` opened modal, popovers made with the popover API): not captured as a layer. Use a `swap` fragment if the thing lives inside a region, or leave it out and mark it unreachable.
- **`:hover`, `:focus` and `:active`**: the page is made still with the mouse parked, so those states are never in a capture. Their rules remain in the CSS but no state shows them.
- **Quirks mode**: a page with no `<!doctype html>` renders in quirks mode, and a shadow root takes the lab page's standards mode, so Today and the variants draw it in standards mode. What quirks mode changes (a line holding only an inline block loses its line height, percentage heights, table cells) can differ by a pixel or more; the tools print a note when the capture recorded quirks mode.
- **`vh`/`vw` lengths** refer to the lab window, not the capture viewport.
- **`<use href>` sprites** and font icons are not harvested as icons (the markup keeps them, and they draw if the sprite is in the page markup).
- **One viewport** for the whole capture. A responsive app is captured at one width; capture a second lab for another.
- **`--only`** rebuilds the CSS from the one page it visits; run a full capture after any change that adds route-split stylesheets.
- **Asset file names** for the same file differ between a file:// capture and an http capture.
- **Time and randomness.** Anything the app draws from the clock or a random source differs between captures. Fix the clock or seed the data in a hook (`timezone` is already `UTC`), and prefer relative text to be redacted.

## After a capture

Run `scaffold --update` (it refreshes `kit/` and the pages, never your files), then `check`. Read the counts the tool printed (states, fragments, icons, assets, skipped) and the token table. If a block's state is missing from the capture, its Preview button disappears and its cells say `Not in this capture: <state key>`, and `check` names a state key the capture does not hold, with the keys it does. If a cell says the block drew nothing, compare `attr` in `capture.config.json` with the attribute the block reads (see `config.md`). Both are findings to report, not bugs to hide.

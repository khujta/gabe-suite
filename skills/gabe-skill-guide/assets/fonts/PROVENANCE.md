# The caption face (Computer Modern, through KaTeX)

**What:** two files of KaTeX 0.16.28 (MIT, Khan Academy and other contributors; licence in `LICENSE-KaTeX.txt`):
`KaTeX_Main-Regular.woff2` and `KaTeX_Main-Bold.woff2`. They are Computer Modern, LaTeX's roman.

**Why:** a guide's page wears Look A, the Blackboard stage of Neo's architecture explainer (3Blue1Brown's colours), and
that page sets its figure captions in Computer Modern, the face 3Blue1Brown's videos use for text. `guide.py scaffold`
inlines both cuts into `page.css` as `"GSG CM"` (about 51 KB), so the page travels alone.

**Where from:** a copy already on the machine (`~/projects/refrepos/everything-claude-code/node_modules/katex/`,
`dist/fonts/`); nothing was downloaded. The bytes match the copies Neo's explainers inline.

| File | sha256 |
|---|---|
| KaTeX_Main-Regular.woff2 | `c2342cd8b869e01752a9321dc17213fc40d4d04c79688c1d43f2cf316abd7866` |
| KaTeX_Main-Bold.woff2 | `0f60d1b897938ec918c8ce073092411baf9438f6739465693ff18b0f9d20b021` |

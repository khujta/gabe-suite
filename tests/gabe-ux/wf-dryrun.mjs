// node wf-dryrun.mjs <workflow.js> <args.json> — run a gabe-ux workflow template against stub agents.
// Each stub returns the smallest object its schema allows, so the script runs end to end with no model call.
// Prints one JSON line: { ok, labels, bad_prompts, error }. bad_prompts = labels whose prompt carries
// "undefined", "[object Object]" or "NaN" — a brief key the template reads but the brief never filled.
import { readFileSync } from "node:fs"

const [script, argsPath] = process.argv.slice(2)
const src = readFileSync(script, "utf8").replace(/^export const meta =/m, "const meta =")
const args = JSON.parse(readFileSync(argsPath, "utf8"))

const fill = (s) => {
  if (!s) return null
  if (s.enum) return s.enum[0]
  const t = Array.isArray(s.type) ? (s.type.includes("null") ? "null" : s.type[0]) : s.type
  if (t === "object") return Object.fromEntries((s.required || []).map((k) => [k, fill(s.properties[k])]))
  return { array: [], string: "", integer: 0, number: 0, boolean: false, null: null }[t] ?? null
}
const labels = [], bad = []
const agent = async (prompt, opts = {}) => {
  labels.push(opts.label)
  if (/undefined|\[object Object\]|NaN/.test(prompt)) bad.push(opts.label)
  return opts.schema ? fill(opts.schema) : ""
}
const parallel = async (thunks) => Promise.all(thunks.map((t) => t().catch(() => null)))
const pipeline = async (items, ...stages) => Promise.all(items.map(async (it, i) => {
  let v = it
  for (const [k, st] of stages.entries()) { v = await st(k === 0 ? it : v, it, i) }
  return v
}))
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor
try {
  const run = new AsyncFunction("args", "agent", "parallel", "pipeline", "phase", "log", "budget", src)
  const out = await run(args, agent, parallel, pipeline, () => {}, () => {}, { total: null, spent: () => 0, remaining: () => Infinity })
  console.log(JSON.stringify({ ok: !!out, labels, bad_prompts: bad, error: null }))
} catch (e) {
  console.log(JSON.stringify({ ok: false, labels, bad_prompts: bad, error: String(e.message || e) }))
}

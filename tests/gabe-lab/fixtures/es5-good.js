/* ES5 that LOOKS modern in its comments and strings: the scan must stay silent on all of it.
 * An arrow (a) => a, const x = 1, let y, `template`, class Foo {}, import z from "z", export default 1, ...spread */
// const z = (q) => q;   let w;   `tpl`   async function f() { await g(); }
var s1 = "a => b, const c, let d, `t`, ...rest, import x, class Y {}";
var s2 = 'it\'s a => b and `c` and ...d';
var re1 = /=>|\bconst\b|`|\.\.\./g;
var re2 = /[`'"]/;
var half = 10 / 2 / 5;
var obj = { fn: function (a, b) { return a / b; }, more: [1, 2, 3] };
function legacy(list) {
  var out = [];
  for (var i = 0; i < list.length; i++) out.push(list[i] * 2);
  return out.join(", ") + (re1.test("x") ? " // not a comment" : "");
}
window.GOOD = { s1: s1, s2: s2, re2: re2, half: half, obj: obj, legacy: legacy };

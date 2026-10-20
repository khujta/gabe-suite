/* The function block's last file (lab.config.js files): function.js defines ELAB_FUNCTION and this runs it once the frozen
 * page's pieces have loaded, so the block's rail reads the page's own words and glyphs. Browser file: ES5. */
(function () {
  if (typeof window.ELAB_FUNCTION === "function") window.ELAB_FUNCTION();
  else console.error("function: function.js did not load before lib/fn-register.js (lab.config.js files)");
})();

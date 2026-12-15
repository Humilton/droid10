// Build the web bundle from the farm bubble game sources (js/*.js, CommonJS).
// Wraps each file in an IIFE-scoped CommonJS loader so the page can load it
// with a plain <script> tag. The user files stay verbatim; only the copies
// in this game's js/ dir carry the web adaptations (boot to map, cyan color,
// _resize export). Re-run after any change to js/*.js:
//   node tools/build-web.js
// Then bump the ?v= on bundle.js in index.html.
'use strict';
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '..', 'js');
const OUT = path.join(__dirname, '..', 'bundle.js');
const ORDER = ['util', 'config', 'i18n', 'board', 'levels', 'storage', 'fx', 'audio', 'share', 'main'];
const out = [];
out.push('(function () {');
out.push("  'use strict';");
out.push('  var __modules = {};');
out.push('  function __require(p) { var k = String(p).replace(/^\\.\\//, "").replace(/\\.js$/, ""); if (!Object.prototype.hasOwnProperty.call(__modules, k)) throw new Error("farm module not loaded: " + p); return __modules[k]; }');
out.push('  function __define(name, fn) { var module = { exports: {} }; fn(__require, module, module.exports); __modules[name] = module.exports; }');
for (const name of ORDER) {
  const src = fs.readFileSync(path.join(DIR, name + '.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
  out.push('  __define(' + JSON.stringify(name) + ', function (require, module, exports) {');
  out.push(src);
  out.push('  });');
}
out.push("  window.__farmGame = __modules['main'];");
out.push('})();');
fs.writeFileSync(OUT, out.join('\n') + '\n');
console.log('bundle written: bundle.js (' + ORDER.length + ' modules)');

import fs from 'node:fs';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const { default:postcss } = await import(pathToFileURL(process.env.POSTCSS_PATH || '/tmp/probe-redesign-qa/node_modules/postcss/lib/postcss.mjs').href);
const css = postcss.parse(fs.readFileSync(new URL('../probe.css',import.meta.url),'utf8'));
const tokens = new Map();
let cards = 0;
css.walkDecls(/^--type-/, decl => {
  const key = decl.parent.parent.type === 'atrule' ? decl.parent.parent.params + decl.prop : decl.prop;
  tokens.set(key, decl.value);
});
assert.equal(tokens.get('--type-card'), '1.125rem');
assert.equal(tokens.get('(max-width:600px)--type-card'), '1rem');
assert.equal(tokens.get('--type-copy'), '1rem');
assert.equal(tokens.get('--type-note'), '.875rem');
css.walkRules(rule => {
  if (!rule.selectors.some(s => /\bh3$/.test(s))) return;
  rule.walkDecls(/^(font|font-size)$/, decl => {
    assert.ok(decl.value.includes('var(--type-card)'), rule.selector);
    cards++;
  });
});
assert.ok(cards >= 15, 'Expected coverage of card title rules');
assert.match(css.toString(), /\.page-head h1,\.join-intro h1\{font-size:var\(--type-page\)/);
assert.match(css.toString(), /\.brand-words strong\{font-size:22px/);
assert.match(css.toString(), /#nav a\{font-size:14px/);
console.log('PASS:', cards, 'card title rules and shared type scale');

import fs from 'node:fs';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const { default:postcss } = await import(pathToFileURL(process.env.POSTCSS_PATH || '/tmp/probe-redesign-qa/node_modules/postcss/lib/postcss.mjs').href);
const css = postcss.parse(fs.readFileSync(new URL('../probe.css',import.meta.url),'utf8'));
const baseline = JSON.parse(fs.readFileSync(new URL('../docs/redesign-baseline.json',import.meta.url),'utf8'));
let checked = 0;
const expectedGroups = new Map();
for (const entry of baseline.headingDeclarations) {
  const selector=entry.selector.replaceAll('home-discoveries','home-selected-research').replaceAll('.discovery-list','.selected-research-list').replaceAll('.pi-profile-intro h1','.pi-profile-intro .pi-name');
  const key=JSON.stringify([selector,entry.media,entry.property]);
  if(!expectedGroups.has(key))expectedGroups.set(key,[]);
  expectedGroups.get(key).push(entry.before.replace(/(\d*\.?\d+)(rem|px|vw)\b/g,(_,n,u)=>Number(n)/2+u));
}
for(const [key, expected] of expectedGroups) {
  const [selector,media,property]=JSON.parse(key);
  const actual=[];
  css.walkRules(rule=>{
    if(rule.selector!==selector || (rule.parent.type==='atrule'?rule.parent.params:null)!==media)return;
    rule.walkDecls(property,decl=>actual.push(decl.value));
  });
  if(actual.length){assert.deepEqual(actual,expected,`Unexpected title scaling: ${selector}`);checked+=actual.length;}
}
assert.ok(checked>40,'Insufficient baseline heading coverage');
assert.match(css.toString(),/body\{[^}]*font:16px\/1.65/);
assert.match(css.toString(),/\.brand-words strong\{font-size:22px/);
assert.match(css.toString(),/#nav a\{font-size:14px/);
console.log(`PASS: ${checked} retained heading declarations are exactly 50% of baseline; body, brand and navigation unchanged. Computed browser sizes still need visual QA.`);

// DOM tests are not a substitute for real-browser layout inspection.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { JSDOM } = await import(pathToFileURL(process.env.JSDOM_PATH || '/tmp/probe-redesign-qa/node_modules/jsdom/lib/api.js').href);
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const site = JSON.parse(read('data/site.json'));
const baseline = JSON.parse(read('docs/redesign-baseline.json'));
let assertions = 0;
function check(value, message) { assert.ok(value, message); assertions++; }
const prefix = '/lab/';
function redirect(route) {
  const pathname = route.split(/[?#]/)[0];
  const html = read(pathname.endsWith('/') ? pathname + 'index.html' : pathname);
  if (html.includes('data-page=')) return route;
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const current = new URL(prefix + route, 'http://localhost');
  let result;
  vm.runInNewContext(script, { URL, URLSearchParams, location: { href: current.href, search: current.search, hash: current.hash, replace: value => { result = value; } } });
  check(result.startsWith('http://localhost' + prefix), `Redirect retains subpath: ${route}`);
  return result.slice(('http://localhost' + prefix).length);
}
async function open(route, lang = 'en', reduced = false, enableTranslations = true) {
  route = redirect(route);
  const pathname = route.split(/[?#]/)[0];
  const file = !pathname || pathname.endsWith('/') ? pathname + 'index.html' : pathname;
  const dom = new JSDOM(read(file), { url: 'http://localhost' + prefix + route, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, errors = [], timers = new Map();
  let timer = 0;
  w.localStorage.setItem('siteLang', lang);
  w.console.error = error => errors.push(error);
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.matchMedia = () => ({ matches: reduced, addEventListener() {}, removeEventListener() {} });
  w.setTimeout = (fn, ms) => { timers.set(++timer, {fn, ms}); return timer; };
  w.clearTimeout = id => timers.delete(id);
  w.fetch = async value => {
    const pathname = decodeURIComponent(new URL(String(value), w.location.href).pathname);
    if (!pathname.startsWith(prefix)) throw new Error('Asset escaped site subpath');
    const file = path.join(root, pathname.slice(prefix.length));
    return { ok: fs.existsSync(file), json: async () => JSON.parse(fs.readFileSync(file, 'utf8')), text: async () => fs.readFileSync(file, 'utf8') };
  };
  const appSource = enableTranslations ? read('app.js').replace('const languageSwitchEnabled = false;', 'const languageSwitchEnabled = true;') : read('app.js');
  await w.eval(`(async()=>{${appSource.replaceAll('import.meta.url', JSON.stringify('http://localhost' + prefix + 'app.js'))}\n})()`);
  await new Promise(resolve => setImmediate(resolve));
  check(!errors.length, `${route} ${lang}: ${errors}`);
  check(!w.document.querySelector('.page-head h1 br'), 'Page titles have no forced line breaks');
  check(!w.document.querySelector('.pi-profile-intro .eyebrow + .eyebrow, .pi-selected .section-heading .eyebrow, #selected-research .section-heading .eyebrow'), 'No duplicate PI or research labels');
  for (const label of w.document.querySelectorAll('.page-head .eyebrow, .section-heading .eyebrow')) {
    check(!label.textContent.includes(' / ') && label.textContent.trim().toLowerCase() !== label.nextElementSibling?.textContent.trim().toLowerCase(), `${route}: repeated heading or path: ${label.textContent}`);
  }
  if (w.document.querySelector('.join-intro')) check(!w.document.querySelector('.page-head'), 'Join Us duplicate title banner removed');
  check(![...w.document.querySelectorAll('a,button')].some(el => el.textContent.includes('\u2197')), 'Buttons and links have no northeast arrows');
  return { w, d:w.document, timers, close:() => w.close() };
}
function htmlFiles(dir=root) {
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(e => {
    if (['.git','assets','data','scripts','source','docs'].includes(e.name)) return [];
    const file=path.join(dir,e.name);
    return e.isDirectory() ? htmlFiles(file) : e.name.endsWith('.html') ? [path.relative(root,file)] : [];
  });
}
assert.deepEqual(site.studies.map(s=>({id:s.id,areas:s.areas})),baseline.studies);
assert.deepEqual(site.areas.map(a=>a.id),baseline.areas);
assert.deepEqual(site.activities.map(a=>a.id),baseline.activities);
assert.deepEqual(site.selectedResearch,baseline.selectedResearch);
check(site.studies.length===20 && site.activities.length===10, 'Baseline record counts retained');
for (const savedLanguage of ['en', 'zh']) {
  const production = await open('index.html', savedLanguage, false, false);
  check(production.d.documentElement.lang === 'en', 'English overrides previously saved language');
  const languageButton = production.d.querySelector('#language');
  check(languageButton.hidden && languageButton.disabled, 'Language switch is hidden and disabled');
  languageButton.click();
  check(production.d.documentElement.lang === 'en', 'Disabled switch keeps English');
  production.close();
}
check(!site.researchers && !site.join, 'Unused interviews and duplicated recruitment data removed');
for (const file of htmlFiles()) {
  if (file === 'target-2035/index.html') {
    check(read(file).includes('content="0;url=https://www.thesgc.org/target2035"'), 'Legacy Target route redirects to SGC');
    continue;
  }
  let route=file;
  if (file.endsWith('/study.html')) route+='?study=spark-seq';
  if (file.endsWith('/story.html')) route+='?person=guoyan-luo';
  if (file.endsWith('/activity.html')) route+='?id=1';
  for (const lang of ['en','zh']) {
    const c=await open(route,lang);
    check(c.d.querySelectorAll('h1').length===1, `${route}: one h1`);
    for (const carousel of c.d.querySelectorAll('.carousel')) {
      const slides = carousel.querySelectorAll('.slide').length;
      check(carousel.querySelectorAll('.dot').length === (slides > 1 ? slides : 0), 'Only multiple slides require dots');
    }
    check(c.d.title.includes('Probing Biology') && !c.d.title.includes('Aptomics & Cell Atlas'), 'Browser brand');
    check(c.d.querySelectorAll('#nav > a, .research-nav > a').length===7, 'Seven top-level navigation links');
    assert.deepEqual([...c.d.querySelectorAll('#research-links a')].map(a=>a.pathname),
      [...baseline.areas, 'publications'].map(id=>'/lab/research/'+id+'/'));
    const targetNav = c.d.querySelector('#nav .target2035-nav');
    check(targetNav?.getAttribute('aria-label')==='Target 2035' && targetNav.href==='https://www.thesgc.org/target2035', 'Target wordmark links to SGC');
    check(c.d.querySelector('footer a[href="https://www.thesgc.org/target2035"]'), 'Footer links to SGC');
    check(targetNav.querySelector('img')?.src.endsWith('/target2035-header.svg') && !targetNav.querySelector('.target2035-wordmark'), 'Target navigation uses the single-row supplied vector artwork');
    check(c.d.querySelector('.header-brand .brand-picture img')?.src.endsWith(site.logo), 'Header retains lab logo');
    check(c.d.querySelector('#nav a').href==='http://localhost/lab/', 'Vision targets home');
    check(c.d.querySelector('#language').nextElementSibling.id==='theme-toggle','Language and theme controls retained');
    check(!c.d.querySelector('.home-interview,.researcher-card,.personal-story'), 'No interview UI');
    for(const e of c.d.querySelectorAll('a[href],img[src]')) {
      const target=new URL(e.getAttribute(e.tagName==='IMG'?'src':'href'),c.w.location.href);
      if(target.origin!=='http://localhost')continue;
      check(target.pathname.startsWith(prefix), 'Internal asset retains subpath');
      let file=path.join(root,decodeURIComponent(target.pathname.slice(prefix.length)));
      if(target.pathname.endsWith('/'))file=path.join(file,'index.html');
      check(fs.existsSync(file),`Missing linked file: ${target.href}`);
      if(e.tagName==='A') check(!/\/(minds|discoveries|software|join)\//.test(target.pathname),`Canonical internal route: ${target.href}`);
    }
    c.close();
  }
}
for(const lang of ['en','zh']) {
  const c=await open('index.html',lang);
  check(!c.d.querySelector('#home-story'), 'Homepage Story section removed');
  check(c.d.querySelector('#home-selected-research-section + #target-2035 + .news-band'), 'Target section precedes news');
  check(c.d.querySelector('#target-2035 .target-logo[href="https://www.thesgc.org/target2035"] img[src$="/target2035-original.png"]'), 'Original Target 2035 logo links to SGC');
  check(c.d.querySelectorAll('#target-2035 a').length===2 && c.d.querySelector('#target-2035 .text-link[href="https://www.thesgc.org/target2035"]'), 'Only logo and official site links in Target section');
  check(c.d.querySelector('#nav a[href$="/story/"]'), 'Independent Story navigation retained');
  check(c.d.querySelector('.intro-play[aria-controls="intro-film"]') && !c.d.querySelector('.hero-grid video'), 'Only play icon in hero grid');
  const intro=c.d.querySelector('dialog#intro-film:not([open]) video[controls][playsinline][preload="none"]');
  check(intro && !intro.autoplay && !intro.muted, 'Lab video starts on demand with audio');
  for(const src of [intro.src,intro.poster]) {
    check(src.startsWith('http://localhost/lab/assets/home/') && fs.existsSync(path.join(root,new URL(src).pathname.slice(prefix.length))), 'Local intro asset exists');
  }
  check(c.d.querySelector('.hero-copy .handwritten').innerHTML==='Wonder for Science, Wonder in Life.','Single-line punctuated slogan');
  check(c.d.querySelectorAll('.handwritten').length===1,'Slogan only appears once on homepage');
  check(!c.d.querySelector('.hero-bottom'),'Hero discipline list and closer-look link removed');
  const headlines=c.d.querySelector('.news-ticker');
  check(headlines.querySelectorAll('li:not([inert])').length===1,'One active news headline');
  const recent=site.news.filter(n=>!n.important || !n.image).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
  assert.deepEqual([...headlines.querySelectorAll('a')].map(a=>a.pathname.split('/').pop()),recent.map(n=>n.id+'.html'));
  assert.deepEqual([...headlines.querySelectorAll('time')].map(el=>el.dateTime),recent.map(n=>n.date));
  check(c.d.querySelector('#vision') && !c.d.querySelector('#vision .principles'),'Valid vision anchor');
  assert.deepEqual([...c.d.querySelectorAll('.vision-direction')].map(a=>a.dataset.direction),baseline.areas);
  for (const card of c.d.querySelectorAll('.vision-direction')) {
    check(card.querySelector('img')?.src.endsWith('/assets/home/research/' + card.dataset.direction + '-symbol.webp'), 'Matching research artwork');
  }
  check(!c.d.querySelector('.student-research-story'), 'No editorial placeholders on home');
  const slider=c.d.querySelector('#home-selected-research');slider.querySelector('[data-slide="1"]').click();
  check(slider.querySelector('.carousel-track').style.transform==='translateX(-100%)','Horizontal carousel');
  check([...c.timers.values()].some(timer=>timer.ms===4000),'Four-second interval');
  c.d.querySelector('#menu').click();check(c.d.querySelector('#nav').classList.contains('open'),'Menu expands');
  c.d.querySelector('#menu').dispatchEvent(new c.w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));check(!c.d.querySelector('#nav').classList.contains('open'),'Escape closes menu');c.close();
  const s=await open('story/',lang);
  check(!s.d.querySelector('.culture-mosaic'),'Story photo wall removed');
  check(s.d.querySelector('#culture .carousel'),'Story activity carousel retained');
  check(s.d.querySelectorAll('#culture a.activity-cover[href]').length===site.activities.length,'Every activity cover opens its detail');
  check(s.d.querySelector('#pi .pi-name').textContent==='Qin Wu / 吴芩','Both PI names');
  check(s.d.querySelectorAll('.pi-bio-grid article').length===2,'PI biography embedded');
  check(s.d.querySelectorAll('.pi-selected-grid article').length===3,'PI selected papers retained');
  check(!s.d.querySelector('.values,.pi-preview-link'),'Old slogans and PI preview removed');
  check(!s.d.querySelector('.pi-signoff,.handwritten'),'PI and shared footer do not repeat homepage slogan');
  for(const p of site.origins.locations){const circle=s.d.querySelector(`.map-point[data-province="${p.id}"] circle:not(.hit)`);check(Math.abs(Number(circle.getAttribute('r'))**2-25*p.count)<1e-6,'Map area proportional to count');}
  s.d.querySelector('.origin-chip').click();check(s.d.querySelector('#origin-status').textContent.includes('('),'Count in map selection');
  check([...s.timers.values()].some(timer=>timer.ms===4500),'Activities delay 0.5 seconds');s.close();
  const j=await open('join-us/',lang);check(j.d.querySelectorAll('.recruitment-directions article').length===4,'Four recruitment directions');check(!j.d.querySelector('details.admission'),'No duplicate admissions');j.close();
  const n=await open('news/',lang);check(n.d.querySelectorAll('.news-category').length===7,'Seven news categories');check(n.d.querySelectorAll('.news-title-list li').length===site.news.length,'All news titles');check(!n.d.querySelector('main img,.news-summary'),'Title-only news list');
  check(!n.d.querySelector('.news-ticker'),'Standalone news shows full category lists');
  n.close();
  const a=await open('story/activities/',lang);
  check(a.d.querySelectorAll('.activity-category').length===3,'Three activity groups');
  check(!a.d.querySelector('.news-card,.news-grid'),'Activities use rows rather than news cards');
  const entries = [...a.d.querySelectorAll('.activity-category li > a.activity-entry')];
  assert.deepEqual(entries.map(e=>e.href.split('?id=')[1]).sort(),site.activities.map(e=>String(e.id)).sort());
  check(a.d.querySelectorAll('.activity-entry img').length===site.activities.filter(e=>e.image).length,'No placeholder photos');
  a.close();
}
for(const activity of site.activities){const c=await open('story/activity.html?id='+activity.id);check(c.d.querySelectorAll('main img').length===(activity.image?1:0),'One representative photo');if(activity.image)check(c.d.querySelector('main img').src.endsWith(activity.image),'Cover and detail share photo');c.close();}
const pubs=await open('research/publications/?year=2025&area=discover');
check(pubs.d.querySelectorAll('.pub-item').length>0,'URL filters restore');
pubs.d.querySelector('#clear-filters').click();check(pubs.d.querySelectorAll('.pub-item').length===20,'All publications visible');
check(!pubs.d.querySelector('#pub-results img,[data-mode]'),'Text-only publications without image controls');
check(pubs.d.querySelector('#nav a[aria-current="page"]').textContent==='Research','Publication page belongs to Research navigation');
check(!pubs.d.querySelector('.full-authors a'),'Publication author lists omit source links');
for (const item of pubs.d.querySelectorAll('.pub-item')) {
  check(!item.open && !item.querySelector('a[href*="study.html"]'), 'Collapsed without a study redirect');
  const title = item.querySelector('.pub-title');
  title.click();
  check(item.open && item.querySelector('.pub-summary')?.textContent.length > 60, 'Title opens an inline study summary');
  title.click();
  check(!item.open, 'Title collapses summary');
  check(item.querySelector('.full-authors p')?.textContent.trim(), 'Full author names retained');
  assert.deepEqual([...item.querySelectorAll('.pub-links a')].map(a=>a.textContent), ['DOI','PDF']);
}
check(!pubs.d.querySelector('.student-research-story'),'No placeholders in ordinary papers');
pubs.d.querySelector('#query').value='SPARK';pubs.d.querySelector('#query').dispatchEvent(new pubs.w.Event('input'));check(pubs.d.querySelectorAll('.pub-item').length===1,'Search works');
pubs.d.querySelector('#area').value='design';pubs.d.querySelector('#area').dispatchEvent(new pubs.w.Event('input'));check(pubs.d.querySelector('.empty-state'),'Combined empty state');
pubs.d.querySelector('#language').click();check(pubs.d.documentElement.lang==='zh-CN','Language toggle');check(!pubs.d.querySelector('[data-mode],#pub-results img'),'Text-only layout retained after language toggle');pubs.close();
check(redirect('discoveries/study.html?study=apt-seq#main')==='research/study.html?study=apt-seq#main','Legacy study preserves ID/hash');
check(redirect('minds/story.html?person=guoyan-luo')==='research/study.html?study=spark-seq','Interview redirects to study');
check(redirect('minds/pi/')==='story/#pi','PI redirect');
check(redirect('join/?source=old#apply')==='join-us/?source=old#apply','Legacy recruitment query/hash');
const reduced=await open('index.html','en',true);check(reduced.timers.size===0,'Reduced motion');reduced.close();
check(site.origins.locations.reduce((n,p)=>n+p.count,0)===site.origins.coverage.withHometown,'Aggregate count matches source');
for(const s of site.studies)for(const asset of [s.cover,s.pdf,s.selectedImage].filter(Boolean))check(fs.existsSync(path.join(root,asset)),'Publication asset exists');
console.log(`Passed ${assertions} assertions across ${htmlFiles().length} entry points and both languages, including /lab/ subpath.`);

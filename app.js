const base = new URL('./', import.meta.url);
const targetURL = 'https://www.thesgc.org/target2035';
const url = path => new URL(path, base).href;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const storage = {
  get(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* Private browsing still works. */ } }
};
const languageSwitchEnabled = false;
let lang = languageSwitchEnabled && storage.get('siteLang', 'en') === 'zh' ? 'zh' : 'en';
const t = (en, zh) => lang === 'zh' ? zh : en;
const local = obj => obj?.[lang] || obj?.en || '';
let data;
let cleanups = [];
const page = document.body.dataset.page;
const params = () => new URLSearchParams(location.search);
const findStudy = id => data.studies.find(s => s.id === id);
const studyURL = id => url(`research/study.html?study=${encodeURIComponent(id)}`);
const areaURL = id => url(`research/${id}/`);
const more = () => t('Show more', '展开更多');
const link = (path, text, cls = 'text-link') => `<a class="${cls}" href="${esc(url(path))}">${text}</a>`;
const kicker = text => `<p class="eyebrow">${text}</p>`;
const head = (title, lead = '', meta = '') => `<section class="page-head wrap">${meta ? kicker(meta) : ''}<h1>${title.replace(/<br\s*\/?\s*>/gi, ' ')}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}</section>`;
const sectionHead = (label, title, extra = '') => `<div class="section-heading"><div>${label ? kicker(label) : ''}<h2>${title}</h2></div>${extra}</div>`;
const slogan = () => '<span class="handwritten">Wonder for Science, Wonder in Life.</span>';
function brand() {
  return `<div class="brand-lockup"><span class="brand-picture"><img src="${url(data.logo)}" alt="" fetchpriority="high"></span><span class="brand-words"><strong>Probing Biology</strong><span lang="zh">功能核酸组学团队</span></span></div>`;
}
function researchNav(active) {
  const items = data.areas.map(a => [areaURL(a.id), a.title, 'area:' + a.id]);
  items.push([url('research/publications/'), 'Publications', 'publications']);
  return `<div class="research-nav">
    <a href="${url('research/')}" aria-controls="research-links" aria-expanded="false" ${active === 'research' ? 'aria-current="page"' : ''}>Research</a>
    <div id="research-links" hidden>${items.map(([href, label, id]) =>
      `<a href="${href}" ${page === id ? 'aria-current="page"' : ''}>${esc(label)}</a>`).join('')}</div>
  </div>`;
}
function header() {
  const active = page === 'publications' || page.startsWith('area') || page.startsWith('study') ? 'research' : ['activity', 'culture'].includes(page) ? 'story' : page.startsWith('news:') ? 'news' : page;
  return `<header class="site-header"><div class="header-inner">
    <div class="header-brand"><a class="brand-home" href="${url('')}" aria-label="Probing Biology Home">${brand()}</a>
    <span class="brand-divider" aria-hidden="true"></span><img class="header-institution" src="${url('assets/branding/HIMCASlogo2.png')}" alt="${t('Hangzhou Institute of Medicine, CAS', '中国科学院杭州医学研究所')}"></div>
    <div class="header-actions"><button id="menu" class="plain-button menu-toggle" aria-controls="nav" aria-expanded="false">${t('Menu', '菜单')}</button>
    <nav id="nav" aria-label="${t('Main navigation', '主导航')}">${[['', 'Vision'], ['research', 'Research'], ['story', 'Story'], ['resources', 'Resources'], ['target-2035', 'Target 2035'], ['news', 'Latest News'], ['join-us', 'Join Us']].map(([route, name]) =>
      route === 'research' ? researchNav(active) :
      `<a href="${route === 'target-2035' ? targetURL : url(route ? route + '/' : '')}" ${route === 'target-2035' ? 'class="target2035-nav" aria-label="Target 2035"' : ''} ${active === (route === 'join-us' ? 'join' : route || 'home') ? 'aria-current="page"' : ''}>${route === 'target-2035' ? `<img src="${url('assets/branding/target2035-header.svg')}" alt="">` : name}</a>`).join('')}</nav>
    <button id="language" class="plain-button language" ${languageSwitchEnabled ? '' : 'hidden disabled'} aria-label="${t('Switch to Chinese', 'Switch to English')}">${t('中文', 'EN')}</button>
    <button id="theme-toggle" class="plain-button theme-toggle" type="button"></button></div>
    </div></header>`;
}
function footer() {
  return `<footer class="footer"><div class="wrap footer-grid"><div><a class="footer-brand" href="${url('')}" aria-label="Probing Biology Home"><span class="brand-picture"><img src="${url(data.logo)}" alt="" loading="lazy"></span><span class="footer-brand-name">Probing Biology</span></a><p>功能核酸组学团队</p></div>
    <div><p class="eyebrow">${t('Based in Hangzhou', '立足杭州')}</p>
    <p><a href="https://www.him.cas.cn/" target="_blank" rel="noopener noreferrer">${t('Hangzhou Institute of Medicine<br>Chinese Academy of Sciences', '中国科学院杭州医学研究所')}</a><br>${t('150 Dongfang Street, Hangzhou, China', '杭州市钱塘区东方街 150 号')}</p></div>
    <div><p class="eyebrow">${t('Stay connected', '保持联系')}</p><a href="mailto:wuqin@him.cas.cn">wuqin@him.cas.cn</a><div class="footer-links">
    ${link('', 'Vision')}${link('research/', 'Research')}${link('story/', 'Story')}${link('resources/', 'Resources')}${link(targetURL, 'Target 2035')}${link('join-us/', 'Join Us')}${link('news/', 'News')}${link('research/publications/', 'All Publications')}${link('story/#culture', 'Culture')}</div></div></div>
    <div class="wrap footer-bottom"><span>© 2026 Probing Biology</span><span>${t('Recognition. Discovery. Possibility.', '识别 · 发现 · 可能')}</span><a href="#top">${t('Back to top ↑', '返回顶部 ↑')}</a></div></footer>`;
}
function scienceCard(s, number = '', selected = false) {
  const article = local(s.article);
  return `<article class="science-card ${selected ? 'selected-research-card' : ''}"><a class="figure-link" href="${studyURL(s.id)}"><img src="${url(selected ? s.selectedImage || s.cover : s.cover)}" alt="${esc(article.title)}" loading="lazy"></a>
    <div class="card-content"><p class="eyebrow">${esc(number)} ${esc(s.journal)} · ${s.year}</p><h3><a href="${studyURL(s.id)}">${esc(article.title)}</a></h3>
    <p>${esc(article.paragraphs[0])}</p><a class="text-link" href="${studyURL(s.id)}">${t('Read study', '阅读研究故事')}</a></div></article>`;
}
function home() {
  return `<section class="home-hero"><div class="wrap hero-grid"><div class="hero-copy">${kicker('FUNCTIONAL NUCLEIC ACIDS & OMICS')}
    <h1>${t('Probing Biology.<br><em>Engineering Function.</em>', '探知生命。<br><em>创造功能。</em>')}</h1>
    <p class="lead">${t('We turn molecular recognition into new ways to read, understand and reprogram biology.', '我们将分子识别转化为读取、理解与调控生命的新方法。')}</p>
    <p class="hero-slogan">${slogan()}</p><div class="button-row">${link('research/', t('Explore research', '探索研究'), 'button')}${link('story/', t('Our story', '团队故事'), 'button outline')}</div></div>
    <button class="intro-play" type="button" aria-haspopup="dialog" aria-controls="intro-film" aria-label="${t('Play lab introduction, 36 seconds', '播放课题组介绍，36 秒')}">
      <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40" fill="currentColor"><path d="M13 8 Q11 7 11 10 V30 Q11 33 13 32 L32 21.5 Q34 20 32 18.5 Z"/></svg>
    </button></div>
    <dialog id="intro-film" aria-label="${t('Qin Wu introduces SPARK-seq', '吴芩老师介绍 SPARK-seq')}">
      <button class="intro-close" type="button" autofocus aria-label="${t('Close video', '关闭视频')}">
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M5 5L19 19M19 5L5 19"/></svg>
      </button>
      <video controls playsinline preload="none" width="1280" height="720" aria-label="${t('Lab introduction', '课题组介绍')}"
        poster="${url('assets/home/lab-intro-poster.jpg')}" src="${url('assets/home/lab-intro-v2.mp4')}">
        ${link('assets/home/lab-intro-v2.mp4', t('Watch the lab introduction', '观看课题组介绍'))}
      </video>
    </dialog>
    </section>
    <section class="section vision-research" id="vision"><div class="wrap" id="home-research">${sectionHead('', 'Research', link('research/', t('Explore research', '探索研究')))}
    <div class="research-constellation"><div class="molecular-field" aria-hidden="true">
      <svg class="molecular-fragment fragment-dna" viewBox="0 0 100 100">
        <path stroke-width="1.2" d="M35 5H65 M37 12.5H63 M42.5 20H57.5 M42.5 35H57.5 M37 42.5H63 M35 50H65 M37 57.5H63 M42.5 65H57.5 M42.5 80H57.5 M37 87.5H63 M35 95H65"/>
        <path stroke-width="3" d="M35 5C35 22 65 33 65 50S35 78 35 95"/>
        <path stroke-width="3" opacity=".65" d="M65 5C65 22 35 33 35 50S65 78 65 95"/>
      </svg>
      <svg class="molecular-fragment fragment-aptamer" viewBox="0 0 112 116">
        <!-- Secondary structure motif: one strand, three stems, two hairpins. -->
        <path stroke-width="2.5" d="M38 105 Q53 105 53 92 V76 Q53 66 43 66 H27
          A13 13 0 1 1 27 50 H43 Q57 50 57 37 V28 A13 13 0 1 1 73 28 V39
          C73 47 88 45 88 57 S69 65 69 77 V93 Q69 102 80 103"/>
        <path stroke-width="1.7" opacity=".8" d="M53 92H69 M53 84H69 M33 50V66 M41 50V66 M57 30H73 M57 38H73"/>
      </svg>
      <svg class="molecular-fragment fragment-quadruplex" viewBox="0 0 100 100">
        <path d="M16 90V38 Q0 12 34 20 V70 M66 70V20 Q100 12 84 38 V90 M34 70 Q50 98 66 70"/>
        <g transform="translate(0 0)"><path d="M16 38L34 20H66L84 38Z"/><circle cx="16" cy="38" r="4"/><circle cx="34" cy="20" r="4"/><circle cx="66" cy="20" r="4"/><circle cx="84" cy="38" r="4"/></g>
        <g transform="translate(0 25)"><path d="M16 38L34 20H66L84 38Z"/><circle cx="16" cy="38" r="4"/><circle cx="34" cy="20" r="4"/><circle cx="66" cy="20" r="4"/><circle cx="84" cy="38" r="4"/></g>
        <g transform="translate(0 50)"><path d="M16 38L34 20H66L84 38Z"/><circle cx="16" cy="38" r="4"/><circle cx="34" cy="20" r="4"/><circle cx="66" cy="20" r="4"/><circle cx="84" cy="38" r="4"/></g>
      </svg>
      <svg class="molecular-fragment fragment-backbone" viewBox="0 0 100 100">
        <path d="M30 2H44L49 13L37 21L25 13Z M30 40H44L49 51L37 59L25 51Z M30 78H44L49 89L37 97L25 89Z"/>
        <path d="M37 21V23 M37 37V40 M37 59V61 M37 75V78 M49 13H80 M49 51H80 M49 89H80"/>
        <circle cx="37" cy="30" r="7"/><circle cx="37" cy="68" r="7"/>
        <text x="33" y="34" font-size="12">P</text><text x="33" y="72" font-size="12">P</text>
      </svg>
      <!-- Open Babel: Nc1ncnc2[nH]cnc12 -->
      <svg class="molecular-fragment fragment-adenine" viewBox="10 10 191 180">
        <path d="M74.6 147L74.6 120 M170.8 80L155.1 101.7 M161.5 80.6L150.4 95.8 M135 108.3L109.3 100 M109.3 100L109.3 60 M109.3 60L135 51.7 M155 58.2L170.8 80 M40 60L63.4 46.5 M86.1 46.6L109.3 60 M84.2 53.8L100.5 63.2 M109.3 100L74.6 120 M100.5 96.8L76.2 110.8 M74.6 120L51.3 106.5 M40 86.8L40 60 M47.2 84.8L47.2 66"/>
        <text x="70.6" y="168.0" font-size="16">NH</text>
        <text x="94.6" y="171.7" font-size="13">2</text>
        <text x="34.0" y="108.0" font-size="16">N</text>
        <text x="68.6" y="48.0" font-size="16">N</text>
        <text x="141.3" y="55.6" font-size="16">N</text>
        <text x="141.3" y="39.6" font-size="16">H</text>
        <text x="141.3" y="120.4" font-size="16">N</text>
      </svg>
      <!-- Open Babel: Nc1nc2[nH]cnc2c(=O)[nH]1 -->
      <svg class="molecular-fragment fragment-guanine" viewBox="10 10 226 180">
        <path d="M194.2 153.5L170.8 140 M133.2 80L133.2 53 M139.2 80L139.2 53 M40 120L55.8 98.3 M49.4 119.4L60.4 104.2 M75.9 91.7L101.6 100 M101.6 100L101.6 140 M94.4 106L94.4 134 M101.6 140L75.9 148.3 M55.9 141.8L40 120 M101.6 100L136.2 80 M136.2 80L159.6 93.5 M170.8 113L170.8 140 M170.8 140L147.6 153.4 M162 136.8L145.8 146.2 M124.9 153.5L101.6 140"/>
        <text x="201.5" y="168.0" font-size="16">NH</text>
        <text x="225.5" y="171.7" font-size="13">2</text>
        <text x="130.2" y="168.0" font-size="16">N</text>
        <text x="57.5" y="160.4" font-size="16">N</text>
        <text x="57.5" y="176.4" font-size="16">H</text>
        <text x="57.5" y="95.6" font-size="16">N</text>
        <text x="130.2" y="48.0" font-size="16">O</text>
        <text x="164.8" y="108.0" font-size="16">NH</text>
      </svg>
      <!-- Open Babel: Nc1cc[nH]c(=O)n1 -->
      <svg class="molecular-fragment fragment-cytosine" viewBox="10 10 164 180">
        <path d="M74.6 147L74.6 120 M107.8 57.4L131.2 43.9 M110.8 62.6L134.2 49.1 M40 60L63.4 46.5 M85.9 46.5L109.3 60 M109.3 60L109.3 87 M97.9 106.6L74.6 120 M92.5 101.4L76.2 110.8 M74.6 120L40 100 M40 100L40 60 M47.2 94L47.2 66"/>
        <text x="70.6" y="168.0" font-size="16">NH</text>
        <text x="94.6" y="171.7" font-size="13">2</text>
        <text x="68.6" y="48.0" font-size="16">N</text>
        <text x="68.6" y="32.0" font-size="16">H</text>
        <text x="137.9" y="48.0" font-size="16">O</text>
        <text x="103.3" y="108.0" font-size="16">N</text>
      </svg>
      <!-- Open Babel: Cc1c[nH]c(=O)[nH]c1=O -->
      <svg class="molecular-fragment fragment-thymine" viewBox="10 10 164 220">
        <path d="M74.6 187L74.6 160 M71.6 80L71.6 53 M77.6 80L77.6 53 M110.8 137.4L134.2 150.9 M107.8 142.6L131.2 156.1 M51.3 93.5L74.6 80 M74.6 80L98 93.5 M109.3 113L109.3 140 M109.3 140L74.6 160 M74.6 160L40 140 M73 150.8L48.8 136.8 M40 140L40 113"/>
        <text x="70.6" y="208.0" font-size="16">CH</text>
        <text x="94.6" y="211.7" font-size="13">3</text>
        <text x="22.0" y="108.0" font-size="16">HN</text>
        <text x="68.6" y="48.0" font-size="16">O</text>
        <text x="103.3" y="108.0" font-size="16">NH</text>
        <text x="137.9" y="168.0" font-size="16">O</text>
      </svg>
    </div>
    <div class="constellation-core"><h2>${t('<span>One vision.</span><span>Four directions.</span>', '<span>一个愿景，</span><span>四个方向。</span>')}</h2></div>
    ${data.areas.map(a => `<a class="vision-direction constellation-card" data-direction="${a.id}" href="${areaURL(a.id)}">
      <picture>
        <source media="${document.documentElement.dataset.theme === 'light' ? 'all' : 'not all'}" srcset="${url(`assets/home/research/${a.id}-symbol-light.webp`)}">
        <img src="${url(`assets/home/research/${a.id}-symbol.webp`)}" width="834" height="466" alt="" loading="lazy">
      </picture>
      <h3>${esc(a.title)}</h3><p>${esc(local(a.subtitle))}</p></a>`).join('')}</div></div></section>
    <section class="section" id="home-selected-research-section"><div class="wrap">${sectionHead('', 'Selected Research', link('research/publications/', t('Browse publications', '查看全部论文')))}<p>${t('From questions to discoveries.', '从问题走向发现。')}</p>
    ${carousel(['spark-seq', 'apt-seq', 'blocker-selex'].map((id, i) => scienceCard(findStudy(id), `0${i + 1} /`, true)), 'home-selected-research')}</div></section>
    ${target2035()}
    <section class="section news-band"><div class="wrap">${sectionHead('', 'Latest News', link('news/', t('All news', '全部新闻')))}${newsCarousel(data.news.filter(n => n.important && n.image), 'home-news')}${newsTicker(data.news.filter(n => !n.important || !n.image).sort((a,b) => b.date.localeCompare(a.date)).slice(0, 5))}</div></section>
    ${joinCallout(true)}`;
}
function joinCallout(home = false) {
  return `<section><a class="join-callout publications-callout" href="${url('join-us/')}" aria-labelledby="join-callout-title"><div class="wrap publications-callout-inner"><div>${home ? '' : kicker('YOUR NEXT CHAPTER')}<h2 id="join-callout-title">${t('Bring your curiosity. Join us.', '带上你的好奇心，加入我们。')}</h2><p>${t('Shape the next discovery with us.', '与我们一起，开启下一次发现。')}</p></div><span class="publications-callout-arrow" aria-hidden="true">&rarr;</span></div></a></section>`;
}
function research() {
  return `${head(t('From recognition<br>to <em>regulation.</em>', '从分子识别<br>到<em>功能调控。</em>'), t('We uncover molecular interactions and engineer functional nucleic acids for biology and medicine.', '我们揭示分子相互作用，设计与构建功能核酸，服务于生物学与医学。'))}
    <div class="wrap section">${data.areas.map((a, i) => `<section class="research-row"><div><h2><a href="${areaURL(a.id)}">${a.title}</a></h2>${lang === 'zh' ? `<h3 lang="zh">${esc(a.subtitle.zh)}</h3><p lang="en"><em>${esc(a.subtitle.en)}</em></p>` : `<h3>${esc(a.subtitle.en)}</h3>`}<p>${esc(local(a.lead))}</p>
      <p class="small-note research-keywords" lang="en">${a.keywords.map(esc).join(' · ')}</p>
      ${lang === 'zh' ? `<p class="small-note research-backgrounds">${esc(a.overviewZh.backgrounds)}</p>` : ''}${link(`research/${a.id}/`, t('Explore this direction', '探索研究方向'), 'button outline')}</div>
      ${figureCarousel(a, i)}</section>`).join('')}</div>
${selectedResearch()}<section><a class="soft section publications-callout" href="${url('resources/')}" aria-labelledby="resources-callout-title"><div class="wrap publications-callout-inner"><div><h2 id="resources-callout-title">Resources</h2></div><span class="publications-callout-arrow" aria-hidden="true">&rarr;</span></div></a></section>`;
}
function figureCarousel(area, i) {
  return carousel(area.studies.map(id => {
    const s = findStudy(id);
    return `<article class="theme-slide"><a href="${studyURL(id)}"><img src="${url(s.cover)}" alt="${esc(local(s.article).title)}" loading="lazy"><div><p class="eyebrow">${s.journal} · ${s.year}</p><h3>${esc(local(s.article).title)}</h3></div></a></article>`;
  }), `theme-${area.id}`, false, 4000 + i * 500);
}
function areaPage(id) {
  const a = data.areas.find(a => a.id === id);
  if (!a) return notFound();
  const studies = a.studies.map(findStudy);
  const featured = a.focus.featured.map(findStudy);
  const remaining = studies.filter(s => !a.focus.featured.includes(s.id));
  const contextual = remaining.filter(s => ['molecular-medicine-era', 'prmt-review', 'drug-resistance-protocol'].includes(s.id));
  const related = remaining.filter(s => !contextual.includes(s));
  const publicationList = items => items.map(s => `<article class="direction-paper"><div><p class="eyebrow">${esc(s.journal)} · ${s.year}</p><h3><a href="${studyURL(s.id)}">${esc(local(s.article).title)}</a></h3><p>${esc(s.publication.title)}</p></div>${link(`research/study.html?study=${encodeURIComponent(s.id)}`, t('Read study', '阅读研究'), 'text-link')}</article>`).join('');
  return `${head(a.title, `${esc(a.subtitle.en)}${lang === 'zh' ? `<br><span lang="zh">${esc(a.subtitle.zh)}</span>` : ''}`)}
    <section class="wrap direction-focus" aria-labelledby="direction-focus-title"><div class="direction-focus-copy">${kicker(t('RESEARCH FOCUS', '研究重点'))}<h2 id="direction-focus-title">${esc(local(a.focus.heading))}</h2><p>${esc(local(a.lead))}</p><ul class="direction-topics">${local(a.focus.topics).map(topic => `<li>${esc(topic)}</li>`).join('')}</ul></div>
      <figure class="direction-focus-art"><img src="${url(`assets/research-concepts/${a.id}.png`)}" alt="${esc(local(a.focus.heading))}" fetchpriority="high"></figure>
      <ol class="direction-process" aria-label="${t('Research approach', '研究思路')}">${local(a.focus.steps).map(step => `<li>${esc(step)}</li>`).join('')}</ol></section>
    <section class="wrap section direction-results">${sectionHead('', t('Research in focus', '代表性成果'))}<div class="direction-result-list">${featured.map(s => directionResult(s, a)).join('')}</div>
      ${related.length ? `<details class="direction-more"><summary>${t('More related studies', '更多相关研究')} <span>(${related.length})</span></summary><div>${publicationList(related)}</div></details>` : ''}
      ${contextual.length ? `<details class="direction-more"><summary>${t('Reviews, perspectives & protocols', '相关综述、观点与实验方法')} <span>(${contextual.length})</span></summary><div>${publicationList(contextual)}</div></details>` : ''}</section>
    <section class="wrap section">${sectionHead('CONNECTED DIRECTIONS', t('Keep exploring.', '继续探索。'))}<div class="tag-row">${data.areas.filter(x => x.id !== id).map(x => link(`research/${x.id}/`, x.title, 'button outline')).join('')}</div></section>`;
}
function directionResult(s, area) {
  const article = local(s.article);
  const figure = s.figureSource;
  const imagePath = s.cover || `assets/research-concepts/${area.id}.png`;
  const caption = s.cover
    ? t(`Publication figure${figure ? ` · ${figure.figure} · PDF p. ${figure.page}` : ''}`, `论文配图${figure ? ` · ${figure.figure} · PDF 第 ${figure.page} 页` : ''}`)
    : t('Concept placeholder · publication figure to be added', '示意图占位 · 待替换为论文图片');
  return `<article class="direction-result"><figure><a href="${s.cover ? url(s.pdf) + (figure ? '#page=' + figure.page : '') : studyURL(s.id)}" aria-label="${esc(t('View figure source: ', '查看图片出处：') + article.title)}"><img src="${url(imagePath)}" alt="${esc(s.cover ? caption + ': ' + article.title : caption)}" loading="lazy"></a><figcaption>${esc(caption)}</figcaption></figure>
    <div class="direction-result-copy"><p class="eyebrow">${esc(s.journal)} · ${s.year}</p><h3><a href="${studyURL(s.id)}">${esc(article.title)}</a></h3><p class="direction-result-summary">${esc(article.paragraphs[1] || article.paragraphs[0])}</p><p class="direction-result-citation">${esc(s.citation)}<br>${esc(s.publication.title)}</p><div class="direction-result-links">${link(`research/study.html?study=${encodeURIComponent(s.id)}`, t('Read study', '了解这项研究'), 'text-link')}<a class="publication-link" href="${esc(s.doiUrl)}" target="_blank" rel="noopener">DOI</a><a class="publication-link" href="${url(s.pdf)}" target="_blank" rel="noopener">${t('PDF', '阅读原文')}</a></div></div></article>`;
}
function studyPage(id) {
  const s = findStudy(id);
  if (!s) return notFound();
  const article = local(s.article);
  return `<div class="wrap breadcrumbs">${link('research/', 'Research')}${link('research/publications/', 'All Publications')}</div>
    ${head(esc(article.title))}
    <article class="wrap article-layout"><aside><p class="eyebrow">${t('Publication', '论文信息')}</p><p>${esc(s.publication.title)}</p><p>${esc(s.citation)}</p><p>${esc(s.journal)} · ${s.year}</p><div class="article-links"><a href="${esc(s.doiUrl)}" target="_blank" rel="noopener">DOI</a><a href="${url(s.pdf)}" target="_blank" rel="noopener">${t('PDF', '阅读 PDF')}</a></div>
    ${authorList(s)}<div class="tag-row">${s.areas.map(id => `<a class="tag" href="${areaURL(id)}">${data.areas.find(a => a.id === id).title}</a>`).join('')}</div>
</aside>
    <div class="prose"><figure><img src="${url(s.cover)}" alt="${esc(article.title)}"><figcaption>${t('Representative figure from the publication. See the original paper for figure captions and experimental details.', '论文代表性图像；图注与实验细节请参阅原文。')}</figcaption></figure>
    ${article.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}
    <div class="paper-end"><p>${esc(s.publication.title)}</p><a class="button" href="${url(s.pdf)}" target="_blank" rel="noopener">${t('Read the paper', '阅读论文')}</a></div></div></article>
    <section class="section wrap">${sectionHead('RELATED STUDIES', t('Follow the connections.', '探索相关研究。'))}<div class="feature-grid">${s.related.filter(id => findStudy(id)).slice(0, 3).map(id => scienceCard(findStudy(id))).join('')}</div></section>`;
}
function selectedResearch() {
  return `<section class="wrap section" id="selected-research">${sectionHead('', t('Selected Research', '代表性研究'))}<div class="selected-research-list">${['spark-seq', 'apt-seq', 'blocker-selex'].map(id => scienceCard(findStudy(id), '', true)).join('')}</div></section>
    <section><a class="soft section publications-callout" href="${url('research/publications/')}" aria-labelledby="all-publications-title"><div class="wrap publications-callout-inner"><div><h2 id="all-publications-title">All Publications</h2></div><span class="publications-callout-arrow" aria-hidden="true">&rarr;</span></div></a></section>`;
}
function authorList(s, showSources = true) {
  const authors = s.publication.authorList;
  const source = showSources ? s.publication.authorSource : null;
  return `<details class="full-authors"><summary>${t('All authors', '完整作者')} (${authors.length})</summary>
    <p>${authors.map(a => `${esc(a.name)}${a.equal ? '<sup>†</sup>' : ''}${a.corresponding ? '<sup>*</sup>' : ''}`).join('; ')}</p>
    <p class="small-note">${t('Site notation: † Equal contribution; * Corresponding author.', '本站统一标记：† 共同贡献；* 通讯作者。')}</p>
    ${source ? `<a class="author-source" href="${url(source.pdf)}#page=${source.page}" target="_blank" rel="noopener">${t('Author list in original PDF', '原文作者名单')} · ${t('page', '页')} ${source.page}</a>` : ''}
    ${source?.equalPage ? `<a class="author-source" href="${url(source.pdf)}#page=${source.equalPage}" target="_blank" rel="noopener">${t('Equal-contribution note', '共同贡献说明')} · ${t('page', '页')} ${source.equalPage}</a>` : ''}</details>`;
}
function pubCard(s) {
  const summary = s.publicationSummary && local(s.publicationSummary);
  return `<details class="pub-item">
    <summary>
      <span class="eyebrow">${esc(s.journal)} · ${s.year}</span>
      <span class="pub-title">${esc(s.publication.title)}</span>
    </summary>
    <div class="pub-body">
      ${summary ? `<p class="pub-summary"><strong>${t('Study summary', '研究概要')}</strong> ${esc(summary)}</p>` : ''}
      <p class="pub-authors">${esc(s.citation)}</p>
      ${authorList(s, false)}
      <div class="pub-links"><a href="${s.doiUrl}" target="_blank" rel="noopener">DOI</a><a href="${url(s.pdf)}" target="_blank" rel="noopener">PDF</a></div>
    </div>
  </details>`;
}
function publications() {
  return `${head('All Publications', t('Read the papers. Follow the ideas.', '阅读论文，追寻科学思路。'))}
    <section class="wrap section publication-section"><form id="filters" class="filter-bar" role="search">
    <label>${t('Search', '搜索')}<input type="search" id="query" name="q" placeholder="${t('Title, author, DOI…', '标题、作者、DOI…')}" value="${esc(params().get('q') || '')}"></label>
    <label>${t('Year', '年份')}<select id="year" name="year"><option value="">${t('All years', '全部年份')}</option>${[...new Set(data.studies.map(s => s.year))].map(y => `<option value="${y}" ${params().get('year') === y ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
    <label>${t('Direction', '方向')}<select id="area" name="area"><option value="">${t('All directions', '全部方向')}</option>${data.areas.map(a => `<option value="${a.id}" ${params().get('area') === a.id ? 'selected' : ''}>${a.title}</option>`).join('')}</select></label>
    <button class="plain-button" type="button" id="clear-filters">${t('Clear filters', '清除筛选')}</button></form>
    <div class="publication-controls"><p id="result-count" role="status"></p></div>
    <div id="pub-results"></div></section>`;
}

function story() {
  return `${head(t('Different minds.<br><em>Shared curiosity.</em>', '不同的思维，<br><em>共同的好奇心。</em>'), t('Science is driven by questions, shaped by ideas, and advanced by people.', '科学由问题驱动，由思想塑造，由人推动。'))}
    ${piProfile()}
    <section id="origins" class="section wrap">${sectionHead(t('WHERE WE COME FROM', '我们来自哪里'), t('Many journeys. One mission.', '不同的来路，共同的使命。'))}
    <p>${t('Our journeys meet in Hangzhou. Province-level counts include current and former members with recorded hometowns.', '我们的旅程在杭州汇合。人数按省级汇总，包含表格中有家乡记录的现任及已离组成员。')}</p>
    <div class="origins-layout"><div id="origin-map" class="origin-map" aria-label="${t('Team origins by province', '团队家乡省份汇总')}"></div><div class="origin-panel"><div class="origin-list">${data.origins.locations.map(p => `<button data-province="${p.id}" class="origin-chip">${esc(p[lang])}</button>`).join('')}</div>
    <p id="origin-status" class="map-status" role="status"></p></div></div></section>
    <section id="culture" class="section soft"><div class="wrap">${sectionHead(t('THE WAY WE WORK', '我们的工作方式'), t('One team. All in.', '同一个团队，全心投入。'))}
    ${activityCarousel()}</div></section>${joinCallout()}`;
}
function piProfile() {
  const person = data.pi[lang];
  const selectedStudies = data.studies.filter(s => ['cd4-aptamer-cells', 'spark-seq', 'apt-seq'].includes(s.id));
  return `<section id="pi" class="wrap section pi-profile"><img class="pi-profile-portrait" src="${url('assets/story/pi/qin-wu.webp')}" width="280" height="280" alt="${t('Portrait of Qin Wu', '吴芩研究员肖像')}"><div class="pi-profile-intro"><p class="eyebrow">${t('PRINCIPAL INVESTIGATOR', '课题组负责人')}</p><h2 class="pi-name">Qin Wu / 吴芩</h2><p>${t('Hangzhou Institute of Medicine<br>Chinese Academy of Sciences', '中国科学院杭州医学研究所')}</p><div class="button-row">${link('research/', t('Explore Research', '探索研究'), 'button outline')}<a class="button outline" href="mailto:wuqin@him.cas.cn">${t('Get in touch', '邮件联系')}</a></div></div></section>
    <section class="wrap section pi-bio-grid"><article><h2>${t('Appointments and honors', '任职与荣誉')}</h2><p>${esc(person.bio1)}</p></article><article><h2>${t('Research and contributions', '研究与学术贡献')}</h2><p>${esc(person.bio2)}</p></article></section>
    <section class="wrap section pi-selected"><div class="section-heading"><div><h2>${t('Selected studies', '代表性研究')}</h2></div></div><div class="pi-selected-grid">${selectedStudies.map(s => `<article><p class="eyebrow">${esc(s.journal)} · ${esc(s.year)}</p><h3><a href="${studyURL(s.id)}">${esc(local(s.article).title)}</a></h3><p>${esc(s.publication.title)}</p><p class="pi-publication-authors">${esc(s.citation)}</p><div class="button-row">${link(`research/study.html?study=${encodeURIComponent(s.id)}`, t('Read study', '阅读研究解读'))}<a class="publication-link" href="${esc(s.doiUrl)}" target="_blank" rel="noopener">DOI</a></div></article>`).join('')}</div></section>`;
}
function carousel(slides, id, vertical = false, delay = 4000) {
  return `<div class="carousel ${vertical ? 'vertical' : ''}" id="${id}" data-delay="${delay}">
    <div class="carousel-window"><div class="carousel-track">${slides.map((s, i) => `<div class="slide" ${i ? 'inert aria-hidden="true"' : ''}>${s}</div>`).join('')}</div></div>
    ${slides.length > 1 ? `<div class="carousel-dots" aria-label="${t('Choose a slide', '选择幻灯片')}">${slides.map((_, i) => `<button class="dot ${i ? '' : 'active'}" data-slide="${i}" aria-label="${t('Slide', '第')} ${i + 1}" aria-pressed="${!i}"></button>`).join('')}</div>` : ''}
    </div>`;
}
const newsCategories = {
  awards: { en: 'Awards', zh: '荣誉奖励' }, research: { en: 'Research', zh: '研究进展' },
  graduation: { en: 'Graduation', zh: '毕业纪念' }, 'annual-review': { en: 'Annual Review', zh: '年度回顾' },
  conferences: { en: 'Conferences', zh: '会议交流' }, 'new-members': { en: 'New Members', zh: '新成员' }, activities: { en: 'Activities', zh: '团队活动' }
};
function newsList(items) {
  return `<ul class="news-title-list">${items.map(n => `<li data-category="${esc(n.category)}"><a href="${url('news/' + n.id + '.html')}" title="${esc(local(n).title)}">${esc(local(n).title)}</a></li>`).join('')}</ul>`;
}
function newsTicker(items) {
  if (!items.length) return '';
  return `<ul class="news-ticker" aria-label="${t('Latest headlines', '最新动态')}">${items.map((n,i) =>
    `<li${i ? ' inert' : ''}><a href="${url('news/' + n.id + '.html')}" title="${esc(local(n).title)}"><span>${esc(local(n).title)}</span><time datetime="${esc(n.date)}">${newsDate(n.date)}</time></a></li>`
  ).join('')}</ul>`;
}
function newsDate(date) {
  if (/^\d{4}$/.test(date)) return date;
  const monthOnly = date.length === 7;
  return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', { year: 'numeric', month: 'short', ...(monthOnly ? {} : { day: 'numeric' }), timeZone: 'UTC' }).format(new Date(date + (monthOnly ? '-01' : '') + 'T00:00:00Z'));
}
function newsMedia(n) {
  const image = n.image || 'assets/placeholders/news-' + (n.category === 'research' ? 'research' : n.category === 'recognition' ? 'recognition' : 'people') + '.svg';
  return '<img src="' + url(image) + '" alt="' + esc(local(n.caption) || local(n).title) + '" loading="lazy" class="media-' + esc(n.imageFit || 'photo') + '">';
}
function newsCard(n, featured = false) {
  const kind = newsCategories[n.category] || newsCategories.research;
  return `<article class="news-card ${featured ? 'news-card--featured' : ''}"><a class="news-card-media" href="${url(`news/${n.id}.html`)}">${newsMedia(n)}</a><div class="news-card-copy"><p class="eyebrow"><span>${t(kind.en, kind.zh)}</span><time datetime="${esc(n.date)}">${n.dateKind === 'record' ? t('Archive: ', '记录：') : ''}${newsDate(n.date)}</time></p><h3><a href="${url(`news/${n.id}.html`)}">${esc(local(n).title)}</a></h3><p class="news-summary">${esc(local(n).summary)}</p>${link(`news/${n.id}.html`, t('Read the story', '阅读新闻'))}</div></article>`;
}
function newsCarousel(items, id) {
  return items.length ? carousel(items.map(n => newsCard(n)), id) : '';
}
function culturePhotos() {
  const photos = [
    { image: 'assets/story/group.webp', caption: t('Lab group photograph', '课题组合影') },
    { image: 'assets/story/lab-work.webp', caption: t('Research in the laboratory', '实验室中的研究工作') },
    { image: 'assets/story/institute.webp', caption: t('Hangzhou Institute of Medicine campus', '杭州医学所院区') },
    ...data.activities.filter(a => a.image).map(a => ({ image: a.image, caption: local(a).title }))
  ];
  return photos.filter((p, i) => photos.findIndex(other => other.image === p.image) === i);
}
function cultureMosaic() {
  return `<div class="culture-mosaic" aria-label="${t('Life in the lab photo gallery', '团队生活照片墙')}">${culturePhotos().slice(0, 6).map((p, i) => `<div class="culture-tile" data-photo="${i}"><img src="${url(p.image)}" alt="${esc(p.caption)}" loading="lazy"></div>`).join('')}</div>`;
}
function activityDate(a) {
  const {date, title} = local(a);
  return date && date !== title && a.category !== 'graduation' ? esc(date) : '';
}
function activityCarousel() {
  return carousel(data.activities.map(a => `<a href="${url('story/activity.html?id=' + encodeURIComponent(a.id))}" class="activity-cover activity-background">${a.image ? `<img class="activity-background-image" src="${url(a.image)}" alt="" loading="lazy">` : ''}<div class="activity-background-copy">${activityDate(a) ? kicker(activityDate(a)) : ''}<h3>${esc(local(a).title)}</h3><p>${esc(local(a).summary)}</p><span class="text-link">${t('View activity', '查看活动')}</span></div></a>`), 'culture-slides', true, 4500) + `<div class="carousel-actions">${link('story/activities/', more(), 'plain-button')}</div>`;
}
function culturePage() {
  const categories = [['gatherings', 'Team Gatherings', '团建与节庆'], ['community', 'Scientific Community', '科研社群交流'], ['graduation', 'Graduation', '毕业纪念']];
  const entry = a => {
    const { title, summary } = local(a);
    const year = activityDate(a);
    return `<li><a class="activity-entry" href="${url('story/activity.html?id=' + encodeURIComponent(a.id))}">
      ${year ? `<time>${year}</time>` : ''}
      <div class="activity-description"><h3>${esc(title)}</h3><p>${esc(summary)}</p></div>
      ${a.image ? `<img src="${url(a.image)}" alt="" loading="lazy">` : ''}
    </a></li>`;
  };
  return `${head('Culture', t('Shared moments, gatherings and life in the lab.', '记录团队相聚、共同成长与科研生活。'))}
    <div class="section wrap activity-archive">${categories.map(([id, en, zh]) => {
      const events = data.activities.filter(a => a.category === id)
        .sort((a, b) => activityDate(b).localeCompare(activityDate(a)));
      return `<section class="activity-category"><h2>${t(en, zh)}</h2>
        <ul>${events.map(entry).join('')}</ul></section>`;
    }).join('')}</div>`;
}
function activityPage() {
  const a = data.activities.find(a => String(a.id) === params().get('id'));
  if (!a) return notFound();
  const record = data.activityRecords.find(n => n.id === a.news);
  return head(esc(local(a).title), '', activityDate(a)) + '<section class="wrap section prose standalone">' + (a.image ? '<figure class="activity-record-photo"><img src="' + url(a.image) + '" alt="' + esc(record ? local(record.caption) : local(a).title) + '"><figcaption>' + esc(record ? local(record.caption) : local(a).title) + '</figcaption></figure>' : '') + (record ? '<div>' + local(record).body + '</div>' : '<p>' + esc(local(a).summary) + '</p>') + link('story/#culture', t('Back to Culture', '返回团队文化')) + '</section>';
}
function newsExtras(n) {
  const gallery = (n.gallery || []).map(photo => '<figure><a href="' + url(photo.image) + '" target="_blank" rel="noopener"><img src="' + url(photo.image) + '" alt="' + esc(local(photo.caption)) + '" loading="lazy"></a><figcaption>' + esc(local(photo.caption)) + '</figcaption></figure>').join('');
  const study = n.study ? findStudy(n.study) : null;
  return (gallery ? '<section class="news-gallery">' + (n.id === 'iupac-breakfast-hangzhou-2026' ? '' : '<h2>' + t('In pictures', '图像记录') + '</h2>') + '<div class="news-gallery-grid">' + gallery + '</div></section>' : '')
    + (study ? '<div class="news-study-link">' + link('research/study.html?study=' + encodeURIComponent(study.id), t('Explore the related research', '阅读相关研究')) + '</div>' : '');
}
function newsPage(id) {
  if (!id) return `${head(t('Latest News', '最新动态'), t('Discoveries, recognition and moments from the lab.', '记录团队的研究进展、荣誉与重要时刻。'))}<section class="section wrap">${Object.entries(newsCategories).map(([category, label]) => `<section class="news-category"><h2>${esc(local(label))}</h2>${newsList(data.news.filter(n => n.category === category))}</section>`).join('')}</section>`;
  const n = [...data.news, ...data.activityRecords].find(n => n.id === id);
  if (!n) return notFound();
  const body = local(n).body.replace(/<p><a class="tool-link"[\s\S]*?<\/p>/g, '')
    .replaceAll('Wu Lab', 'Probing Biology').replaceAll('吴芩课题组', '功能核酸组学团队');
  return `${head(esc(local(n).title), '', (n.dateKind === 'record' ? t('Archive date: ', '记录日期：') : '') + newsDate(n.date))}<article class="section wrap prose standalone"><figure class="news-detail-media">${newsMedia(n)}${n.showCaption === false ? '' : `<figcaption>${esc(local(n.caption))}</figcaption>`}</figure><div class="news-detail-copy">${body || `<p>${esc(local(n).summary)}</p>`}</div>${newsExtras(n)}${link('news/', t('Back to News', '返回新闻'))}</article>`;
}
function resourcesPage() {
  return `${head('Resources')}<section class="section wrap resource-list">
    <article><h2>TNBC</h2><p>${t('Software for triple-negative breast cancer subtyping. A public software release is not yet linked here.', '三阴性乳腺癌分型软件。目前尚未提供可核实的公开软件入口。')}</p>${link('research/study.html?study=glut1-tnbc', t('Related research', '相关研究'))}</article>
    <article><h2>Aptamer Clustering</h2><p>${t('Aptamer sequence clustering software. Documentation and a public release link will be added when available.', '适配体序列聚类软件。文档与公开发布链接将在核实后补充。')}</p></article>
    <article><h2>${t('Selected aptamers', '已筛选的适配体')}</h2><p>${t('Validated sequences and usage information will be listed after review. Refer to the original publications for reported sequences and conditions.', '经核实的序列与使用信息将在整理后公布。目前请参阅原论文中的序列与实验条件。')}</p>${link('research/publications/', 'All Publications')}</article></section>`;
}
function target2035() {
  return `<section class="section" id="target-2035"><div class="wrap target-columns">
      <a class="target-logo" href="${targetURL}"><img src="${url('assets/branding/target2035-original.png')}" width="640" height="544" loading="lazy" alt="${t('Target 2035 official website', 'Target 2035 官方网站')}"></a>
      <div><h2>${t('Open science', '开放科学')}</h2><p>${t('This global open-science initiative aims to develop a pharmacological modulator for every human protein by 2035. Shared tools and data help researchers investigate protein function and discover new therapeutic opportunities.', '这项全球开放科学倡议的目标是在2035年前为每个人类蛋白开发药理学调节工具。共享工具和数据有助于研究蛋白功能、探索新的治疗机会。')}</p>
        ${link(targetURL, t('Official website', '官方网站'))}
      </div>
    </div></section>`;
}
function join() {
  return `<section class="wrap section join-intro" id="apply"><h1>${t('Bring your curiosity. Join us.', '带上你的好奇心，加入我们。')}</h1><p>${t('We welcome master’s students, doctoral students and postdoctoral researchers across chemistry, biology, computation and medicine. Our open research directions are:', '我们欢迎化学、生物、计算与医学等领域的硕士研究生、博士研究生及博士后，围绕以下四个方向开展研究：')}</p><a class="button" href="mailto:wuqin@him.cas.cn">wuqin@him.cas.cn</a></section><section class="wrap section recruitment-directions">${data.areas.map(a => `<article><h2>${a.title}</h2><h3>${esc(local(a.subtitle))}</h3><p>${esc(local(a.lead))}</p><p>${esc(lang === 'zh' ? a.overviewZh.backgrounds : a.overviewZh.backgroundsEn)}</p>${link('research/' + a.id + '/', t('Explore the direction', '了解研究方向'))}</article>`).join('')}</section>`;
}
function notFound() {
  return `${head(t('This story is not here.', '未找到这篇内容。'), '', '404')}<div class="wrap section">${link('', t('Return home', '返回首页'), 'button')}</div>`;
}
function render() {
  cleanups.forEach(fn => fn()); cleanups = [];
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  let content;
  const [type, id] = page.split(':');
  switch (type) {
    case 'home': content = home(); break;
    case 'vision': content = home(); break;
    case 'research': content = research(); break;
    case 'area': content = areaPage(id); break;
    case 'study': content = studyPage(id || params().get('study')); break;
    case 'publications': content = publications(); break;
    case 'story': content = story(); break;
    case 'activity': content = activityPage(); break;
    case 'culture': content = culturePage(); break;
    case 'news': content = newsPage(id); break;
    case 'resources': content = resourcesPage(); break;
    case 'join': content = join(); break;
    default: content = notFound();
  }
  document.querySelector('#app').innerHTML = `<div id="top"></div>${header()}<main id="main">${content}</main>${footer()}`;
  document.title = `${document.querySelector('h1')?.textContent || 'Research'} | Probing Biology`;
  const themeButton = document.querySelector('#theme-toggle');
  const updateThemeButton = () => {
    const mode = window.probeTheme?.mode || 'system';
    const labels = { system: t('Auto', '自动'), light: t('Light', '浅色'), dark: t('Dark', '深色') };
    const next = { system: 'light', light: 'dark', dark: 'system' }[mode];
    const dark = document.documentElement.dataset.theme === 'dark';
    document.querySelectorAll('.constellation-card source').forEach(source => {
      source.media = dark ? 'not all' : 'all';
    });
    document.querySelector('.header-institution').src = url(`assets/branding/${dark ? 'HIMCASlogo2-dark-v2.svg' : 'HIMCASlogo2.png'}`);
    document.querySelector('.target2035-nav img').src = url(`assets/branding/${dark ? 'target2035-header-dark.svg' : 'target2035-header.svg'}`);
    const homeLogo = document.querySelector('.target-logo img');
    if (homeLogo) homeLogo.src = url(`assets/branding/target2035-original${dark ? '-dark' : ''}.png`);
    const icon = dark
      ? '<path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z"/>'
      : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>';
    themeButton.innerHTML = `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icon}</svg>`;
    themeButton.setAttribute('aria-label', t(`Theme: ${labels[mode]}. Switch to ${labels[next]}`, `配色：${labels[mode]}。切换为${labels[next]}`));
    themeButton.title = themeButton.getAttribute('aria-label');
  };
  themeButton.onclick = () => window.probeTheme?.cycle();
  window.addEventListener('themechange', updateThemeButton);
  cleanups.push(() => window.removeEventListener('themechange', updateThemeButton));
  updateThemeButton();
  document.querySelector('#language').onclick = () => {
    if (!languageSwitchEnabled) return;
    const y = scrollY;
    lang = lang === 'en' ? 'zh' : 'en'; storage.set('siteLang', lang);
    render(); window.scrollTo({ top: y, behavior: 'instant' });
    document.querySelector('#language').focus({ preventScroll: true });
  };
  const menu = document.querySelector('#menu');
  const navGroup = document.querySelector('.research-nav');
  const toggle = navGroup.querySelector('a');
  const links = navGroup.querySelector('#research-links');
  function expandResearch(open) {
    toggle.setAttribute('aria-expanded', String(open));
    links.hidden = !open;
  }
  toggle.onclick = event => {
    if (links.hidden && (window.innerWidth <= 1200 || event.pointerType === 'touch') && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      expandResearch(true);
    }
  };
  toggle.onkeydown = event => {
    if (event.key === 'ArrowDown' || event.key === ' ') {
      event.preventDefault();
      expandResearch(true);
      links.querySelector('a').focus();
    }
  };
  toggle.onpointerenter = event => {
    if (event.pointerType === 'mouse' && window.innerWidth > 1200) expandResearch(true);
  };
  navGroup.onpointerleave = () => {
    if (!navGroup.contains(document.activeElement)) expandResearch(false);
  };
  navGroup.onfocusout = event => {
    if (!navGroup.contains(event.relatedTarget)) expandResearch(false);
  };
  const dismissResearch = event => {
    if (!navGroup.contains(event.target)) expandResearch(false);
  };
  document.addEventListener('click', dismissResearch);
  cleanups.push(() => document.removeEventListener('click', dismissResearch));
  menu.onclick = () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    document.querySelector('#nav').classList.toggle('open', open);
  };
  const closeNavigation = event => {
    if (event.key === 'Escape') {
      if (!links.hidden) {
        expandResearch(false);
        toggle.focus();
        return;
      }
      if (menu.getAttribute('aria-expanded') !== 'true') return;
      menu.setAttribute('aria-expanded', 'false');
      document.querySelector('#nav').classList.remove('open'); menu.focus();
    }
  };
  document.addEventListener('keydown', closeNavigation);
  cleanups.push(() => document.removeEventListener('keydown', closeNavigation));
  initCarousels();
  initCultureMosaic();
  initVisionTransition();
  initNewsScroll();
  if (type === 'home') initIntroFilm();
  if (type === 'publications') initPublications();
  if (type === 'story') initMap();
}
function initIntroFilm() {
  const trigger = document.querySelector('.intro-play');
  const dialog = document.querySelector('#intro-film');
  const video = dialog.querySelector('video');
  trigger.onclick = () => {
    dialog.showModal();
    video.play().catch(() => { if (dialog.open) video.focus(); });
  };
  dialog.querySelector('.intro-close').onclick = () => dialog.close();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  dialog.onclose = () => {
    video.pause();
    video.currentTime = 0;
    trigger.focus({ preventScroll: true });
  };
}
function initCultureMosaic() {
  const wall = document.querySelector('.culture-mosaic');
  if (!wall) return;
  const photos = culturePhotos();
  const tiles = [...wall.children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let timer, finishTimer, incoming, activeTile, stopped = false, inView = !('IntersectionObserver' in window);
  const eligible = () => !stopped && inView && !document.hidden && !reduced.matches;
  const schedule = () => {
    clearTimeout(timer);
    if (eligible()) timer = setTimeout(update, 2200 + Math.random() * 2600);
  };
  function update() {
    if (!eligible()) return;
    activeTile = tiles[Math.floor(Math.random() * tiles.length)];
    const visible = new Set(tiles.map(tile => Number(tile.dataset.photo)));
    const choices = photos.map((_, i) => i).filter(i => !visible.has(i));
    if (!choices.length) return;
    const index = choices[Math.floor(Math.random() * choices.length)];
    incoming = new Image();
    incoming.alt = photos[index].caption;
    incoming.onload = () => {
      if (!eligible()) { incoming = null; schedule(); return; }
      const direction = ['left', 'right', 'up', 'down'][Math.floor(Math.random() * 4)];
      incoming.className = `tile-incoming from-${direction}`;
      activeTile.append(incoming);
      finishTimer = setTimeout(() => {
        activeTile.firstElementChild.remove();
        incoming.className = '';
        activeTile.dataset.photo = index;
        incoming = null;
        schedule();
      }, 850);
    };
    incoming.onerror = () => { incoming = null; schedule(); };
    incoming.src = url(photos[index].image);
  }
  const reset = () => {
    clearTimeout(timer); clearTimeout(finishTimer);
    if (incoming) { incoming.onload = incoming.onerror = null; incoming.remove(); incoming = null; }
    schedule();
  };
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting; reset();
  }, { threshold: .15 }) : null;
  observer?.observe(wall);
  document.addEventListener('visibilitychange', reset);
  reduced.addEventListener('change', reset);
  schedule();
  cleanups.push(() => {
    stopped = true; reset(); observer?.disconnect();
    document.removeEventListener('visibilitychange', reset);
    reduced.removeEventListener('change', reset);
  });
}
function initVisionTransition() {
  const section = document.querySelector('.vision-research');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!section || reduced.matches || !('IntersectionObserver' in window)) return;
  section.classList.add('reveal-ready');
  const reveal = () => {
    section.classList.add('revealed');
    observer.disconnect();
  };
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) reveal();
  }, { threshold: 0.12 });
  observer.observe(section);
  const motion = () => { if (reduced.matches) reveal(); };
  reduced.addEventListener('change', motion);
  section.addEventListener('focusin', reveal);
  cleanups.push(() => {
    observer.disconnect();
    reduced.removeEventListener('change', motion);
    section.removeEventListener('focusin', reveal);
  });
}
function initNewsScroll() {
  const list = document.querySelector('.news-ticker');
  if (!list || list.children.length < 2) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rows = [...list.children];
  let current = 0, timer, touchX;
  function show(step) {
    const old = rows[current];
    const focused = old.contains(document.activeElement);
    current = (current + step + rows.length) % rows.length;
    const next = rows[current];
    old.inert = true;
    next.inert = false;
    if (focused) next.querySelector('a').focus({preventScroll:true});
    if (!reduced.matches) {
      const options = {duration:480, easing:'ease-in-out'};
      old.animate({transform:['translateX(0)', `translateX(${-100 * step}%)`]}, options);
      next.animate({transform:[`translateX(${100 * step}%)`, 'translateX(0)']}, options);
    }
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (document.hidden || reduced.matches || list.matches(':hover, :focus-within')) return;
    timer = setTimeout(() => show(1), 4000);
  }
  list.onkeydown = event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(event.key === 'ArrowRight' ? 1 : -1);
  };
  list.ontouchstart = e => { touchX = e.touches[0].clientX; clearTimeout(timer); };
  list.ontouchend = e => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 36) show(dx < 0 ? 1 : -1);
    else schedule();
  };
  list.ontouchcancel = list.onmouseleave = schedule;
  list.onmouseenter = list.onfocusin = () => clearTimeout(timer);
  list.onfocusout = () => queueMicrotask(schedule);
  reduced.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  schedule();
  cleanups.push(() => {
    clearTimeout(timer);
    reduced.removeEventListener('change', schedule);
    document.removeEventListener('visibilitychange', schedule);
  });
}
function initCarousels() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.carousel').forEach(el => {
    let index = 0, timer, paused = reduced.matches, hovering = false, focused = false;
    const slides = [...el.querySelectorAll('.slide')], dots = [...el.querySelectorAll('.dot')];
    const track = el.querySelector('.carousel-track');
    function show(next) {
      index = (next + slides.length) % slides.length;
      track.style.transform = el.classList.contains('vertical')
        ? `translateY(-${index * 100}%)` : `translateX(-${index * 100}%)`;
      slides.forEach((s, i) => { s.inert = i !== index; s.setAttribute('aria-hidden', String(i !== index)); });
      dots.forEach((d, i) => { d.classList.toggle('active', i === index); d.setAttribute('aria-pressed', String(i === index)); });
    }
    function schedule(delay = 4000) {
      clearTimeout(timer);
      if (paused || hovering || focused || document.hidden || slides.length < 2) return;
      timer = setTimeout(() => { show(index + 1); schedule(); }, delay);
    }
    dots.forEach((d, i) => d.onclick = () => { show(i); schedule(); });
    el.onmouseenter = () => { hovering = true; schedule(); };
    el.onmouseleave = () => { hovering = false; schedule(); };
    el.onfocusin = () => { focused = true; schedule(); };
    el.onfocusout = event => { if (!el.contains(event.relatedTarget)) { focused = false; schedule(); } };
    const visibility = () => schedule();
    document.addEventListener('visibilitychange', visibility);
    const motion = () => { paused = reduced.matches; schedule(); };
    reduced.addEventListener('change', motion);
    schedule(Number(el.dataset.delay));
    cleanups.push(() => { clearTimeout(timer); document.removeEventListener('visibilitychange', visibility); reduced.removeEventListener('change', motion); });
  });
}
function initPublications() {
  const query = document.querySelector('#query'), year = document.querySelector('#year'), area = document.querySelector('#area');
  const output = document.querySelector('#pub-results');
  const filters = () => data.studies.filter(s => (!year.value || s.year === year.value) && (!area.value || s.areas.includes(area.value)) &&
    `${s.publication.title} ${s.citation} ${s.publication.authorList.map(a => a.name).join(' ')} ${s.publication.doi} ${s.article.zh.title}`.toLowerCase().includes(query.value.trim().toLowerCase()));
  function draw() {
    const matches = filters();
    document.querySelector('#result-count').textContent = t(`${matches.length} publications · newest first`, `${matches.length} 篇论文 · 最新优先`);
    if (!matches.length) { output.innerHTML = `<div class="empty-state"><h2>${t('No matching publications.', '未找到匹配论文。')}</h2><p>${t('Try a different keyword or clear the filters above.', '请尝试其他关键词，或清除上方筛选条件。')}</p></div>`; return; }
    const cards = list => `<div class="pub-list">${list.map(s => pubCard(s)).join('')}</div>`;
    output.innerHTML = cards(matches);
  }
  function syncURL() {
    const next = new URL(location.href);
    next.searchParams.delete('expanded');
    for (const [key, value] of [['q', query.value], ['year', year.value], ['area', area.value]]) {
      if (value) next.searchParams.set(key, value); else next.searchParams.delete(key);
    }
    history.replaceState({}, '', next);
  }
  document.querySelector('#filters').onsubmit = event => event.preventDefault();
  for (const field of [query, year, area]) field.addEventListener('input', () => { syncURL(); draw(); });
  document.querySelector('#clear-filters').onclick = () => { query.value = ''; year.value = ''; area.value = ''; syncURL(); draw(); query.focus(); };
  const pop = () => { query.value = params().get('q') || ''; year.value = params().get('year') || ''; area.value = params().get('area') || ''; draw(); };
  window.addEventListener('popstate', pop); cleanups.push(() => window.removeEventListener('popstate', pop));
  draw();
}
async function initMap() {
  const target = document.querySelector('#origin-map');
  const controller = new AbortController();
  cleanups.push(() => controller.abort());
  try {
    const response = await fetch(url('assets/people/china.svg'), { signal: controller.signal });
    if (!response.ok) throw new Error('Map unavailable');
    const xml = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    const features = xml.querySelector('#features');
    if (!features) throw new Error('Invalid map');
    const paths = [...features.querySelectorAll('path')].map(p => `<path d="${esc(p.getAttribute('d'))}" class="${data.origins.locations.some(l => l.id === p.id) ? 'has-origin' : ''}"/>`).join('');
    // Hangzhou is indicated separately from province-level hometown markers.
    const hub = { x: 745, y: 494 };
    target.innerHTML = `<svg viewBox="0 0 1000 738" role="group" aria-label="${t('Province-level hometown map', '省级家乡地图')}"><g class="map-land">${paths}</g><g class="map-lines">${data.origins.locations.map(p => `<path data-line="${p.id}" d="M${p.x},${p.y} Q${(p.x + hub.x) / 2},${Math.min(p.y, hub.y) - 80} ${hub.x},${hub.y}"/>`).join('')}</g>
      ${data.origins.locations.map(p => `<g class="map-point" role="button" tabindex="0" data-province="${p.id}" aria-label="${esc(p[lang])}${p.count > 0 ? `: ${p.count}` : ''}"><circle cx="${p.x}" cy="${p.y}" r="${Math.max(14, p.count > 0 ? 5 * Math.sqrt(p.count) : 5)}" class="hit"/><circle cx="${p.x}" cy="${p.y}" r="${p.count > 0 ? 5 * Math.sqrt(p.count) : 5}"/><title>${esc(p[lang])}${p.count > 0 ? `: ${p.count}` : ''}</title></g>`).join('')}
      <g class="hub"><circle cx="${hub.x}" cy="${hub.y}" r="9"/><text x="${hub.x + 15}" y="${hub.y + 6}">Hangzhou / Probing Biology</text></g></svg>`;
    const select = id => {
      const province = data.origins.locations.find(p => p.id === id);
      document.querySelectorAll('[data-province]').forEach(el => el.classList.toggle('selected', el.dataset.province === id));
      target.querySelectorAll('[data-line]').forEach(el => el.classList.toggle('selected', el.dataset.line === id));
      document.querySelector('#origin-status').textContent = `${province[lang]}${province.count > 0 ? ` (${province.count})` : ''} → ${t('Hangzhou / Probing Biology', '杭州 / 功能核酸组学团队')}`;
    };
    document.querySelectorAll('[data-province]').forEach(el => {
      el.onclick = () => select(el.dataset.province);
      el.onfocus = () => select(el.dataset.province);
      el.onmouseenter = () => select(el.dataset.province);
      el.onkeydown = event => { if (['Enter', ' '].includes(event.key)) { event.preventDefault(); select(el.dataset.province); } };
    });
  } catch (error) {
    if (error.name !== 'AbortError') target.textContent = t('Map unavailable. The location list remains available.', '地图暂不可用，可通过地点列表阅读来源信息。');
  }
}
try {
  const response = await fetch(url('data/site.json') + new URL(import.meta.url).search);
  if (!response.ok) throw new Error(`Content request failed (${response.status})`);
  data = await response.json(); render();
  if (location.hash) requestAnimationFrame(() => {
    try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); } catch { /* Ignore malformed fragment URLs. */ }
  });
} catch (error) {
  console.error(error);
  document.querySelector('#app').innerHTML = `<main class="wrap section"><h1>Probing Biology</h1><p>${t('The page could not load. Please refresh or open this site using a local HTTP server.', '页面加载失败。请刷新，或通过本地 HTTP 服务打开网站。')}</p><a href="mailto:wuqin@him.cas.cn">wuqin@him.cas.cn</a></main>`;
}

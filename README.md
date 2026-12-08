# Probing Biology

Bilingual static lab website. The redesign is local on `dev/probing-biology-redesign`.
Do not merge, push or deploy without a separate request. Version9/10/11 are unchanged.

## Develop

```sh
python3 -m http.server 5511 --bind 127.0.0.1
```

Open `http://127.0.0.1:5511/`. Relative assets and redirects also support a repository
subpath. Preserve `layout-scale.js`: initial viewport scaling is independent of title sizing.

## Source Files

- `app.js`: page rendering, bilingual copy and interactions.
- `probe.css`: themes, responsive layout and heading sizes. Existing heading sizes
  were halved once, at each original breakpoint. Brand, navigation, slogans and body
  are not scaled. `docs/redesign-baseline.json` records exact before/after declarations.
- `data/editorial.json`: independent news category/importance flags, selected study
  image overrides and three activity classifications. Visits and major conferences
  can be marked important individually. There is currently one important photo story.
- `data/pi.json`: actual PI biography; no member roster or interviews are rendered.
- `data/study-articles.json`, `data/publications.json`, `data/research-map.json`,
  `data/publication-authors.json`: original studies, citations, authors and figures.
- `data/news.json`, `data/news-content.json`, `source/news-v10.html`: news sources.
  The HTML is a build-input archive, not an application entry point.
- `data/activity-media.json`: one representative image per activity. Other photo
  files are retained. Team photographs now live under `assets/story/`.
- `scripts/build.mjs`: data normalization, fixed four-direction memberships, route
  shells and legacy redirects. Recruitment directly reuses these four directions.

Do not edit generated `data/site.json` or route HTML. Run `node scripts/build.mjs`.

## Canonical Routes

`/`, `/research/`, `/research/{discover,design,engineer,translate}/`,
`/research/study.html?study=...`, `/research/publications/`, `/story/`,
`/story/activities/`, `/story/activity.html?id=...`, `/resources/`,
`/target-2035/`, `/news/`, `/join-us/`.

Legacy Minds, PI, Discoveries, Publications, Software, Tools and Join routes redirect
to these pages. Old personal interviews redirect to the corresponding research.
Query parameters and meaningful hash fragments are preserved; the PI redirect targets
`story/#pi`. `join/` contains only a redirect, not a second recruitment implementation.

## Hometown Counts

```sh
python3 scripts/import-origins.py '../20260920_课题组学生信息收集/成员名单及信息汇总.xlsx'
node scripts/build.mjs
```

The importer deduplicates names locally, applies no role or departure-date filter,
and exports only province aggregates and coverage to `assets/people/origins.json`.
Current workbook: 66 named members; 35 hometowns across 18 provinces; 31 missing.
The workbook does not contain a PI row. Do not claim a complete all-member count or
invent the missing location. Visible marker area is proportional to count; hit areas
have a minimum radius, and the Hangzhou hub is separate.

## Validate

```sh
npm install --prefix /tmp/probe-redesign-qa jsdom@26 postcss@8
node scripts/build.mjs
node --check app.js
node scripts/test.mjs
node scripts/test-title-scale.mjs
node scripts/test-theme-mode.mjs
node scripts/test-theme.mjs
git diff --check
```

Set `JSDOM_PATH` if jsdom is elsewhere; `POSTCSS_PATH` similarly controls the CSS
test dependency. No third-party dependencies are served to site visitors.
Tests cover both languages, 57 entry points, repository-subpath redirects,
publication filters/modes, selected story placeholders, embedded PI, map counts,
single-photo activities, carousels and reduced motion. See `docs/redesign-review.md`
for source-image provenance, material gaps and the browser-validation limitation.

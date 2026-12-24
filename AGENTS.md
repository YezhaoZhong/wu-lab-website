# Probing Biology website guide

## Design system

- Edit shared markup in `app.js`, tokens and responsive rules in `probe.css`,
  and source data or `scripts/build.mjs` before rebuilding. Do not hand-edit
  generated route HTML or `data/site.json`. Keep links relative to the site
  base, including repository subpath deployments.
- Use the shared wrap (1240px cap; 48/32/20px side gutters) and section
  rhythm (48-88px). Use one h1 per page. Keep short titles on one line
  when they fit; let long titles wrap without clipping or hidden scrolling.
- Use the existing serif for page and section headings (type-page 22-27px,
  type-section 20-26px). Use the sans family for card headings (type-card
  18px, 16px at 600px and below), body (type-copy 16px), and captions,
  metadata and text actions (type-note 14px). Use the CSS variables, not
  per-page multipliers. Brand, hero, handwritten slogan and navigation
  have separate rules. Preserve initial layout scaling.
- English is the public default. Maintain both languages. Never show
  editorial placeholders in either language. Preserve bilingual identity,
  exact author names, DOI and PDF destinations.
- Use theme tokens for surfaces and text. Maintain 4.5:1 normal text
  contrast and 3:1 large text and control contrast. Keep light and dark
  logos legible, with original proportions and colors unless instructed.

## Images and interactions

- Show whole figures, logos, portraits and article photos with contain
  or intrinsic sizing. Use cover for full-bleed heroes and activity banners
  only where cropping is safe. Keep overlay text live and use a dark scrim.
  Keep publications text-only. Use a single representative activity photo.
- Use semantic links for navigation, buttons for actions. Reserve the fine
  bottom border for text actions. Keep publication titles, DOI and PDF
  links free of underlines and borders. Keep visible focus and hover.
  Keep DOI and PDF labels short. No decorative northeast arrows. Link
  the entire activity banner with one anchor, never nested links. Provide
  meaningful alt text or empty alt when adjacent text names the same link.
- Keep horizontal carousel dots below, activity dots on the right. Hide
  dots for a single slide. Keep the four-second rhythm, 0.5s initial
  activity delay, hover/focus pause and reduced-motion support. Preserve
  the five-row homepage news list; show full titles in the archive.
- Build with `node scripts/build.mjs`. Run `node scripts/test.mjs`,
  `node scripts/test-title-scale.mjs`, `node scripts/test-theme.mjs`,
  `node scripts/test-theme-mode.mjs` and `git diff --check`. Check phone,
  tablet and desktop widths in both themes, including keyboard navigation,
  long titles, image crops, missing assets, and carousel overflow.

## Scientific illustration guide

## Scope and reference

For new scientific illustrations on this website, use
`assets/home/hero-background.png` (960 x 540) as the visual reference.
Inspect it before drafting a prompt and supply it as a style reference when
the image tool supports that. A specific user brief overrides these defaults.
Do not restyle existing figures, data plots, logos or photographs by default.

## Homepage reference prompt

This is a visual reconstruction, not the original generation prompt.

> Create a cinematic 16:9 scientific editorial illustration for a molecular
> biology lab homepage. A single folded nucleic acid aptamer rises out of a
> recessed pocket in a much larger protein. View the contact from slightly
> above the pocket rim. The protein fills the lower right, cropped by the
> bottom and right edges. Its irregular, rounded molecular surface is matte
> indigo and muted periwinkle, with fine velvety texture, soft subsurface
> scattering, pale icy ridges and deep blue occlusion in the folds.
>
> Trace one continuous, translucent sea-glass teal backbone upward through a
> loose central twist into an open hairpin silhouetted near the upper right.
> Short, distinct, faceted bases project inward. Let the overlapping strands
> show through one another. Use a broad, cool key from the upper right to
> catch thin silver highlights on the edges. Add just one small, soft
> ivory-gold reflection where the strand meets the pocket at roughly 74%
> across and 70% down. Keep the contact and central fold sharp; gently soften
> the near protein rim and distant lobes. No hard outlines.
>
> Reserve the left 40% as uninterrupted near-black midnight navy for HTML
> copy. Let the background lift into a faint slate-blue haze behind the upper
> loop. Keep the silhouette legible, the lighting restrained and the frame
> completely free of lettering, labels, arrows, logos and watermarks.

## Reusable style prompt

Replace the bracketed fields for each new illustration. Keep the visual
language, not the homepage molecule or layout.

> Depict [subject and scientifically supported relationship] as a
> dimensional scientific editorial render. Focus on [one visual takeaway].
> Compose for [aspect ratio, crop and text-safe area]. Use a near-black navy
> field, muted mineral blues, cool upper-right rim light, soft shadows and
> gentle depth falloff. Contrast translucent teal nucleic acids with matte,
> softly textured blue protein surfaces when present. Use a tiny warm
> highlight only if there is a meaningful focal contact. Preserve
> [essential structural features]. Match the reference's quiet contrast and
> material detail. No decorative particles, neon halos, lens flares, HUD
> graphics, generic DNA helices, baked-in text or watermark.

## Review before use

- Treat the reference as art direction, not experimental evidence. Do not
  invent binding sites, sequences or interactions. For exact geometry use
  validated source structures or supplied figures, not a generative guess.
- For a hero, check the actual desktop and mobile cover crops with the site
  overlay enabled. Keep the focal point visible and text readable. Do not
  bake the website's dark overlay into the image a second time.
- For cards, center the key relationship within the crop instead of reserving
  the hero's left margin. For explanatory diagrams, prioritize legibility
  over cinematic blur and keep labels editable separately.
- Check both website themes. Preserve the original reference and save new
  artwork separately in the relevant section's asset directory.

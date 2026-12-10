# CLAUDE.md

Bilingual personal portfolio. Full plan: `docs/PLAN.md`. Private source material: `docs/CONTENT.md` (gitignored, local only, never commit it).

## Stack
- Astro (latest) + TypeScript (strict), plain CSS with custom properties, content collections, `astro:assets` for images.
- Pretendard self-hosted, subset per language at build time by `integrations/font-subset.mjs` (one small woff2 per locale; keeps Korean fonts in budget). No Google Fonts, no tag managers, no third-party embeds.
- Design tokens live in `src/styles/tokens.css`; UI strings in `src/i18n/en.json` and `ko.json`. Accent: lime (`--accent` #c6f432, dark `--accent-ink` on it) for fills only: buttons, badges, the active filter, text selection, and the mouse-hover fill on Experience/Archive rows. Thin lines such as underlines use `--accent-line` (dark olive on the light theme, lime on dark), since lime has too little contrast on off-white.
- Hosting: Cloudflare Pages (static output, `dist`), direct upload with no Git integration: a push never deploys. Deploy with `npm run build` then `npx wrangler pages deploy dist --project-name reino-dev-portfolio --branch <branch>`; `--branch main` is production, any other branch is a preview at `<branch>.reino-dev-portfolio.pages.dev` (previews send `noindex`, so their SEO score reads 66). Lighthouse CI runs in GitHub Actions.
- Avoid Next.js, Three.js, video backgrounds. GSAP and Lenis are allowed (see Motion); the `animations` branch that added them was merged into `main` on 2026-12-10.

## Languages
- English at `/`, Korean at `/ko/`, matching paths. Astro i18n: `defaultLocale: 'en'`, `locales: ['en','ko']`, `prefixDefaultLocale: false`.
- Language toggle is a plain link. Never redirect by browser language.
- `<html lang>` per page, `hreflang` pairs, `x-default` = English.
- Write both languages together for every section. Korean is written natively, not translated word for word. Korean text: `word-break: keep-all`, line-height 1.7.

## Performance budget (home page, mobile)
- Lighthouse Performance 90+, Accessibility and SEO 95+
- LCP < 2.5 s on fast 4G (the hero name is painted by its intro animation), CLS < 0.05
- HTML + CSS + JS < 160 KB compressed, JS < 80 KB (GSAP + Lenis), fonts on first load < 150 KB
- Above-the-fold images < 200 KB, total page weight < 1 MB
- Check on every deploy. Do not merge changes that break the budget.
- Measuring LCP: Lighthouse's default mobile run simulates slow 4G, not fast 4G. Local LHCI (`npx @lhci/cli autorun`, served from `dist`) skips real network latency. For the budget, test the live site with `--throttling.rttMs=60 --throttling.throughputKbps=9000`. On 2026-12-10 (after the merge) production scored Performance 95–98, Accessibility and SEO 100, with HTML + CSS + JS 80 KB and JS 66 KB; LCP on fast 4G was 0.9–1.2 s in most runs, but about one run in three reached 2.6 s.

## Motion
- Page-to-page: native cross-document View Transitions (`@view-transition` in `global.css`, no JS router). A featured card title and its case-study heading share `view-transition-name: case-<slug>`.
- Motion layer (decided 2026-12-06: UI and motion matter more than raw speed here): GSAP (ScrollTrigger, SplitText) + Lenis in `src/scripts/motion.ts`. Effects: hero letter reveal, block-wipe heading reveals (a block per line, dark on light, lime on dark; headings only, since SplitText's aria-label is only valid there), typed labels (dates, meta labels), fade-up content, count-up numbers, hero parallax/scale, stacking sticky featured cards (desktop: top-aligned; phones: each card sticks by its bottom edge, so it is read in full before the next covers it), velocity-driven marquee bands (`src/components/Marquee.astro`), magnetic buttons, card spotlight, letter-by-letter text roll on nav links/buttons/filter chips, lime row-hover fill, and a follower cursor ring (mouse only, native cursor stays). Experience and Archive rows are uncovered by a wiping bar (`--bar`).
- Ambience: `src/components/Ambient.astro` (fixed lime radial glows, a route map of running-lane bands traced from my own runs with route labels and 5 km markers, static SVG grain; a lime glint along the lanes was tried and dropped on 2026-12-09), vertical outlined section words (`.ghost-word`), timeline rules drawing in, skill tags popping in, hand-drawn lime strokes (name swoosh, outcome loops). Ambience, row reveals and typed labels are set up in an idle task after load, to keep them out of TBT.
- Route assets: `tools/routes/` builds `public/routes/*.svg` from privacy-trimmed shapes (`gpx2route.py` drops the first and last km and keeps only a normalized shape). Never commit raw `.gpx` files (gitignored): they reveal start and end points.
- Decorative motifs come from my own life (endurance running, triathlon, other sports, Indonesia, Korea), not from reference sites: the topographic contours were dropped on 2026-12-09 for looking too much like landonorris.com.
- Layout pieces from the motion work: Experience is a dark band with lens-curved edges (`.dark-band`, `--curve` animated; its padding must not depend on `--curve`), dark surfaces use `--panel`. Contact stays a plain section like the others (a dark tabbed panel was tried and dropped on 2026-12-09). Phones get a Menu button and a dark drop-down panel instead of the second nav row (`Header.astro`; the inline row stays without JS). Page transition: lime sweep (View Transitions, CSS only).
- References: these effects were adapted from recordings of landonorris.com (motion ideas only; no assets, layouts or branding copied). Keep new effects in their own commits so they can be reverted.
- Progressive enhancement is mandatory: the page must be complete with JS off. The head script adds `html.motion` only when motion is allowed, and drops it after 3 s if `motion.ts` never adds `motion-ready`. Only `[data-hero]` children are pre-hidden by CSS.
- Honor `prefers-reduced-motion` by turning all motion off (motion.ts does nothing, marquees stay still).
- Still no WebGL, autoplay video, preloaders or hiding the native cursor.

## Privacy: never publish personal details
- `docs/CONTENT.md` is a private superset. Never copy it wholesale into the site or any public file.
- Never publish: phone number, home address, birth date, visa details, GPA or percentage conversion, transcript info, family info, or anything from its "Facts for application forms" section.
- Public contact is only email, GitHub, LinkedIn, blog, and the CV PDF (`public/CV_Reino Joseph_General.pdf`; `/resume.pdf` 301s to it). The CV may show the GPA (decided 2026-12-10); the site's own pages never do. The CV must still leave out phone, address, birth date and visa details.
- Don't claim what CONTENT.md marks as unconfirmed (e.g. Anchord or EveryBeday ownership, hackathon placement). EveryBeday co-developer is confirmed (2026-12-10). Sprockler is freelance/contract, described by the platform's reach, not personal numbers.

## Working rules
- Build one milestone from the build order in `docs/PLAN.md` at a time, and stop after its deploy.

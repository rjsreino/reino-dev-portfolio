# CLAUDE.md

Bilingual personal portfolio. Full plan: `docs/PLAN.md`. Private source material: `docs/CONTENT.md` (gitignored, local only, never commit it).

## Stack
- Astro (latest) + TypeScript (strict), plain CSS with custom properties, content collections, `astro:assets` for images.
- Pretendard self-hosted, subset per language at build time by `integrations/font-subset.mjs` (one small woff2 per locale; keeps Korean fonts in budget). No Google Fonts, no tag managers, no third-party embeds.
- Design tokens live in `src/styles/tokens.css`; UI strings in `src/i18n/en.json` and `ko.json`. Accent: lime (`--accent` #c6f432, dark `--accent-ink` on it) for fills only: buttons, badges, the active filter, text selection. Thin lines such as underlines use `--accent-line` (dark olive on the light theme, lime on dark), since lime has too little contrast on off-white.
- Hosting: Cloudflare Pages (static output, `dist`). Lighthouse CI runs in GitHub Actions.
- Avoid Next.js, Three.js, GSAP, video backgrounds. Client JS only in tiny islands (filter, toggle).

## Languages
- English at `/`, Korean at `/ko/`, matching paths. Astro i18n: `defaultLocale: 'en'`, `locales: ['en','ko']`, `prefixDefaultLocale: false`.
- Language toggle is a plain link. Never redirect by browser language.
- `<html lang>` per page, `hreflang` pairs, `x-default` = English.
- Write both languages together for every section. Korean is written natively, not translated word for word. Korean text: `word-break: keep-all`, line-height 1.7.

## Performance budget (home page, mobile)
- Lighthouse Performance / Accessibility / SEO: 95+ each
- LCP < 1.5 s on fast 4G, CLS < 0.05
- HTML + CSS + JS < 100 KB compressed, JS < 15 KB, fonts on first load < 150 KB
- Above-the-fold images < 200 KB, total page weight < 1 MB
- Check on every deploy. Do not merge changes that break the budget.
- Measuring LCP: Lighthouse's default mobile run simulates slow 4G, not fast 4G. Local LHCI (`npx @lhci/cli autorun`, served from `dist`) skips real network latency. For the budget, test the live site with `--throttling.rttMs=60 --throttling.throughputKbps=9000`. On 2026-12-06 the live LCP was 0.65–0.70 s on fast 4G and 1.58–1.78 s on the default slow 4G.

## Motion
- No animation libraries. CSS transitions and native cross-document View Transitions (`@view-transition` in `global.css`, no JS router). A featured card title and its case-study heading share `view-transition-name: case-<slug>`.
- Honor `prefers-reduced-motion` by turning all motion off.
- No WebGL, autoplay video, custom cursors, preloaders, scroll-jacking or letter-by-letter text.

## Privacy: never publish personal details
- `docs/CONTENT.md` is a private superset. Never copy it wholesale into the site or any public file.
- Never publish: phone number, home address, birth date, visa details, GPA or percentage conversion, transcript info, family info, or anything from its "Facts for application forms" section.
- Public contact is only email, GitHub, LinkedIn, blog, and a resume PDF without those details.
- Don't claim what CONTENT.md marks as unconfirmed (e.g. Anchord or EveryBeday ownership, hackathon placement). Sprockler is freelance/contract, described by the platform's reach, not personal numbers.

## Working rules
- Build one milestone from the build order in `docs/PLAN.md` at a time, and stop after its deploy.

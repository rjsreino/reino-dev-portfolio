# Portfolio site plan

Dec 4, 2026 · @Reino

## Summary

Build a static, English-first bilingual site with a full Korean version with Astro, hosted on Cloudflare Pages, that a recruiter can judge in 30 seconds and explore in 3 minutes. Every project gets a card; 2 to 4 flagship projects get full case-study pages and the top of the page.

- **Audience:** Korean recruiters and hiring managers opening a link from Saramin or Wanted, often on a laptop between other applicants, sometimes on a phone. Secondary: engineers who interview you, and non-Korean recruiters.
- **What they need fast:** who you are, what you build, your strongest 2 to 4 projects with your role and outcome, tech stack, and how to contact you or get your resume PDF.
- **Style:** the confidence of landonorris.com (big type, bold color, clean sections) without its heavy motion, video and WebGL.
- **Hard target:** Lighthouse 95+ on mobile, under 150 KB transferred for the home page before images, LCP under 1.5 s on a fast 4G connection.

## Recommended stack

Use Astro with plain CSS and almost no client JavaScript. A portfolio is content, and Astro ships zero JS by default, so pages render as static HTML that loads fast anywhere.

| Layer | Pick | Why |
| --- | --- | --- |
| Framework | Astro (latest, via `npm create astro@latest`) | Static HTML by default, built-in i18n routing, content collections for projects, built-in image optimization |
| Content | Astro content collections, one Markdown/MDX file per project per language | Add a project by adding a file; typed frontmatter catches missing fields |
| Styling | Plain CSS with custom properties (or Tailwind if you already prefer it) | No runtime cost; tokens for color, type and spacing in one file |
| Interactivity | Astro islands only where needed (project filter, language toggle) using vanilla JS or Preact | Keeps JS under \~10 KB |
| Motion | CSS transitions plus the native View Transitions API | Polished page changes with no animation library |
| Images | `astro:assets` `<Image>` / `<Picture>` producing AVIF + WebP at several widths | Correct size per device, lazy loading, no layout shift |
| Fonts | Pretendard (Korean + Latin) via its dynamic-subset build, self-hosted | Standard Korean UI font; subsets load only the glyphs a page uses |
| Hosting | Cloudflare Pages | Free, fast in Korea, preview deploy per branch |

Avoid Next.js, Three.js, GSAP and video backgrounds for this site. They are what make landonorris.com heavy, and none of them help a recruiter read faster. If you want a framework you can show off in interviews, Next.js with static export is the fallback, at the cost of a larger JS bundle.

## Information architecture

One long home page that answers everything a recruiter needs, plus a detail page per flagship project. English lives at `/`, Korean at `/ko/`, with matching paths. Paste the `/ko/` link into Saramin and Wanted, and the `/` link everywhere else.

**Home page, top to bottom**

1. **Hero:** name, one-line role ("Software engineer: mobile, full-stack and applied AI" / "소프트웨어 엔지니어 (모바일·풀스택·AI)", broad enough for every listing and backed by Anchord, EveryBeday, VICKY and Sooiq), a 2-line positioning statement, and three buttons: 이력서 PDF, GitHub, 연락하기.
2. **Featured projects:** 2 to 4 large cards, each linking to its case study.
3. **All projects:** a compact grid or list of every other project, filterable by type or stack.
4. **Experience:** a timeline of jobs, internships, bootcamps, education and awards, newest first, with dates and one line of impact each.
5. **Skills:** grouped by area (language, frontend, backend, infra, tools), only what you would answer interview questions on. No progress bars or percentages.
6. **About:** 3 to 5 sentences on how you work and what you want next.
7. **Contact:** email, GitHub, LinkedIn, blog (velog or Tistory if you write), and resume download.

**URLs**

| Page | English | Korean |
| --- | --- | --- |
| Home | `/` | `/ko/` |
| Project detail | `/projects/<slug>` | `/ko/projects/<slug>` |
| Resume | `/resume.pdf` | `/ko/resume.pdf` |
| Blog (later, room left only) | `/blog/` | `/ko/blog/` |
| 404 | `/404` | shared |

Keep the nav to four anchors (Projects, Experience, Skills, Contact / 프로젝트, 경력, 기술, 연락) plus the language toggle, sticky on scroll. Recruiters on Saramin and Wanted often skim several portfolios in a row, so every section should make sense without reading the one above it.

## Featuring all projects, highlighting the big ones

Sort every project into three tiers with a `tier` field in its frontmatter. The page layout follows the tier, so promoting a project later is a one-word change.

| Tier | Count | How it shows | What it needs |
| --- | --- | --- | --- |
| Flagship | 2 to 4 | Large card near the top, cover image, outcome number, own case-study page | Everything in the template below |
| Notable | 3 to 8 | Medium card in the All projects grid, link to repo or demo | Title, one-line summary, role, stack, period, one image or none |
| Archive | any | One row in a compact list (name, year, stack, link) | Title, year, stack, link |

**Your projects** (from your CV master content and the Anchord mobile README; tiers are my proposal)

| Order | Project | Tier | Your role | Stack to show | Story and proof |
| --- | --- | --- | --- | --- | --- |
| 1 | Anchord (mobile app) | Flagship | Mobile developer (main contributor to the app; confirm your share of the [server](https://github.com/TumbakaraCreations/anchord-server)) | Expo, React Native, React, Expo Router, TypeScript monorepo with shared API client and types, EAS builds, FCM push | A live iOS and Android product with 40 to 50 users, staging and production builds shipped from CI |
| 2 | Sprockler | Flagship | Software Engineer & UX Designer (contract, Feb 2025 to Feb 2026) | Laravel (PHP), Stripe, Mollie, SQL, SCSS, Figma | Origin story: your student redesign led to a job offer, then you shipped it, plus payments and failsafes in production. Context line below |
| 3 | VICKY, edge-cloud navigation assistant | Flagship | Lead | YOLOv8 (custom-trained), ZED SLAM, Whisper, Ollama Phi-3, sentence-transformers, FastAPI, WebSockets | Strongest AI proof: three compute architectures benchmarked under packet loss and latency, for visually impaired users |
| 4 | Sooiq, AI stock prediction | Notable | Frontend & data integration; trained the FinBERT model | React, TypeScript, Tailwind, FastAPI, PyTorch, Hugging Face FinBERT | Built in one weekend at an AngelHack hackathon co-hosted by Coupang, team of four. Discontinued prototype, so present it as a hackathon build and don't link a dead demo |
| 5 | EveryBeday, bidet map of Seoul | Notable | Co-developer, team of four; owned data seeding and data integration (connecting the app to the database and map APIs) | Next.js, PostgreSQL + PostGIS, Supabase, Drizzle, Auth.js with Kakao login, Kakao Maps | Live on Vercel, bilingual, moderation panel; a strong pick for Korean consumer and full-stack roles |
| 6 | Earthquake risk prediction | Notable | Lead | Python, scikit-learn, Redis, Docker, React, Superset, Deck.gl | 90,000+ seismic events processed; the "diurnal bias" finding |
| 7 | Ruetinely | Archive | Creator | Vue, Tailwind, Vite, Netlify | Habit tracker; one row in the compact list |

The Sprockler UI/UX redesign from your exchange semester becomes the opening chapter of the Sprockler case study rather than a separate card. For the Sprockler card, describe the product's reach without claiming it as your own result, for example: "A research platform that connects people's stories with data, used by 100+ organizations in 25+ countries, from Dutch city governments to NGOs such as Oxfam Novib and the Red Cross" ([sprockler.com](https://sprockler.com/)). Use names in text only; don't copy client logos without permission.

Anchord's README doesn't say which screens or features you built. List 3 to 5 that you did before writing the case study.

On the AI trend: you already have real AI work in VICKY (edge vision, local LLM, speech) and Sooiq (FinBERT), and you use AI coding agents daily (Antigravity, Cursor). Put an "AI" tag on those cards and name AI in the hero line. That covers AI listings without a new project.

**What not to publish:** your phone number, home address, birth date, visa details and GPA conversion belong on application forms, not a public site. Show email, GitHub, LinkedIn and the resume PDF (a version without those details).

**What makes a project flagship (pick by these, not by how much you liked building it)**

- Real users, a company, a client or a competition result behind it
- A number you can state (users, latency, revenue, rank, award)
- You owned a clear, large part of it
- It matches the jobs you are applying to

**Flagship card:** cover image, title, one-line problem, your role, period, 3 to 5 stack tags, one outcome number, and "자세히 보기".

**Case-study page template**

1. Summary box: period, team size, your role, stack, links (repo, demo, store page)
2. Problem: what needed solving and for whom
3. My contribution: what you personally did, as a list
4. Technical decisions: 2 or 3 choices, the options you weighed, and why
5. Trouble shooting: one hard bug or limit and how you solved it (Korean interviewers often ask for this, and 트러블슈팅 sections are expected)
6. Results: numbers first, then what you learned
7. Screenshots or a short GIF, plus an architecture diagram as SVG

The All projects list gets a small filter (All / Web / Mobile / Backend / Other, or by stack) built as a tiny island. It works without JS by showing everything.

## Design direction

Borrow landonorris.com's confidence, not its machinery: oversized type, one strong accent color, generous spacing and crisp section changes. Drop the 3D, video and scroll-jacking.

**Keep**

- Huge display headings (clamp from about 48 px on mobile to 120 px on desktop) with tight letter-spacing
- One accent color on a near-black / off-white base, kept in a single CSS variable. Since no color stands out to you, build monochrome first and try 3 accents side by side in step 2 (for example electric blue, signal orange, acid lime) and keep whichever makes the project images look best
- Full-width sections with clear rhythm, large project images that crop cleanly
- Small hover details: image scale 1.02, underline slide, accent color shift
- Page-to-page polish with View Transitions (the project card image morphs into the case-study header)

**Drop**

- WebGL, 3D models, autoplay video, custom cursors, preloaders, scroll-jacking and smooth-scroll libraries
- Text that animates in letter by letter: it delays reading, and recruiters skim

**Rules**

- Dark and light themes via `prefers-color-scheme`, with a toggle
- Honor `prefers-reduced-motion` by turning all motion off
- Body text 17 to 18 px, line-height 1.7 for Korean (Hangul needs more room than Latin)
- `word-break: keep-all` on Korean text so words don't split mid-syllable-block
- Contrast at WCAG AA or better, visible focus states, real buttons and links

To find your look fast, collect 5 to 8 sites you like (landonorris.com plus a few developer portfolios) and have Claude Code turn them into a token file of colors, type scale and spacing before building any page.

## English and Korean

English is the main version at `/`, because your career goes beyond Korea; Korean is a full version at `/ko/`, and that is the link you paste into Saramin and Wanted. Write both for every section in the same step, so neither falls behind.

- **Routing:** Astro's built-in i18n config with `defaultLocale: 'en'`, `locales: ['en', 'ko']`, and `prefixDefaultLocale: false`
- **Content:** one file per language per project (`projects/en/foo.md`, `projects/ko/foo.md`) sharing a slug; UI strings in a small `en.json` / `ko.json`
- **Toggle:** a plain link to the same page in the other language, never a redirect based on browser language (recruiters share links, and auto-redirects break that)
- **SEO:** `<html lang>` set per page, `hreflang` alternates between each pair, `x-default` pointing to English
- **Writing:** write the Korean natively rather than translating word for word. Use the register Korean recruiters expect (합니다/했습니다 style in case studies, short noun phrases in cards)
- **Resume:** an English and a Korean PDF, each linked from its own version
- **Dates and names:** `Mar 2024 – Aug 2024` for English, `2024.03 – 2024.08` for Korean; give your name in both scripts

## Performance budget and assets

Set the budget before the first page and check it on every deploy. These numbers are targets I picked for a content site of this size, not industry rules.

| Metric | Budget (home page, mobile) |
| --- | --- |
| Lighthouse Performance / Accessibility / SEO | 95+ each |
| Largest Contentful Paint | under 1.5 s on fast 4G |
| Cumulative Layout Shift | under 0.05 |
| HTML + CSS + JS, compressed | under 100 KB |
| JavaScript | under 15 KB |
| Fonts on first load | under 150 KB |
| Images above the fold | under 200 KB |
| Total page weight | under 1 MB |

**Asset rules**

- **Images:** source files in `src/assets`, always through `<Image>` / `<Picture>` with AVIF and WebP and `widths` set; only the hero or first flagship image is eager with `fetchpriority="high"`, the rest lazy
- **Fonts:** Pretendard Variable from its dynamic-subset CSS (self-hosted copy), `font-display: swap`, preload only the subset files used by the hero; no second typeface unless it is a small Latin display font
- **Screenshots and demos:** convert GIFs to muted, looping MP4/WebM with a poster image and `preload="none"`, loaded only on case-study pages
- **Diagrams:** SVG, inlined or optimized with SVGO
- **Third parties:** no Google Fonts, no tag managers, no embedded GitHub widgets; fetch GitHub data at build time if you want stars or languages
- **Check it:** Lighthouse CI or `unlighthouse` in a GitHub Action on every pull request, failing the build when a budget is exceeded

## Hosting, domain, SEO and analytics

Host on Cloudflare Pages with a custom domain, connected to the GitHub repo so every push deploys and every branch gets a preview URL.

- **Hosting:** Cloudflare Pages (free tier is enough). Vercel or Netlify work the same way if you prefer them; GitHub Pages works but has no preview deploys
- **Domain:** launch on the free pages.dev address and buy one later if the site turns out well, such as `<name>.dev` or `<name>.kr` (roughly $10 to $20 a year; check current prices at your registrar). It looks more serious on a Saramin profile than a `pages.dev` address
- **Link previews:** an Open Graph image per page (name, role, accent color) so the link looks good when pasted into KakaoTalk, Slack or LinkedIn; generate them at build time
- **Search:** sitemap via `@astrojs/sitemap`, `robots.txt`, structured data for `Person`, and registration with Google Search Console and Naver Search Advisor (Naver matters for Korean name searches)
- **Analytics:** Cloudflare Web Analytics (free, no cookies, no consent banner needed). Track one custom event if possible: resume PDF downloads
- **Email:** a contact `mailto:` link is enough; skip contact forms, which add JS and spam

## Build order for Claude Code

Ship a plain but complete Korean site first (milestone 3), deploy it, then add polish. Each milestone is one Claude Code session that ends with a working deploy.

1. **Setup:** Astro project, TypeScript, Cloudflare Pages deploy from GitHub, Lighthouse CI with the budget above, `CLAUDE.md` describing these rules
2. **Foundation:** design tokens (type scale, spacing, monochrome base plus 3 trial accents), Pretendard subset, base layout, header with nav and language toggle, footer, dark/light theme
3. **Content model and home page (English):** project content collection with `tier`, hero, featured cards (Anchord, Sprockler, VICKY), experience from the CV master content, all-projects list, experience, skills, about, contact. Deploy
4. **Korean version:** `/ko/` routes, UI strings, Korean project files, `hreflang`, Korean resume PDF. Deploy and paste the `/ko/` link into Saramin and Wanted
5. **Case-study pages:** template from the section above, in both languages, for the flagship projects, with optimized images and SVG diagrams
6. **Polish:** View Transitions, hover states, project filter island, reduced-motion handling, 404 page, pick the final accent color
7. **SEO and launch:** OG images, sitemap, structured data, Search Console and Naver Search Advisor, analytics; custom domain if you decide to buy one
8. **Review pass:** test on a mid-range Android phone and Safari, check budgets, have one Korean developer friend read the `/ko/` version as a recruiter would

A good first prompt for Claude Code: paste this doc, then ask for milestone 1 only and tell it to stop after deploying.

## Decisions and open questions

Your answers are built into the sections above; four details are still missing.

Decided on 2026-12-04:

- Roles: apply broadly, so the hero uses the widest honest title; AI shown where projects back it up
- Flagship (proposed after the CV master content): Anchord, Sprockler, VICKY; Sooiq (discontinued), EveryBeday and Earthquake notable; Ruetinely archive. Sprockler copy uses the platform's reach, not personal numbers
- English is the main version, with a full Korean version
- No domain or brand color yet; start on pages.dev and pick a color by trying options
- Blog: room left in the URL plan, not built

Still open:

- [ ] Anchord: which screens or features you built, and any server work (you'll add later; the case study waits for it)
- [ ] EveryBeday: confirm what "connectivity" covered (Supabase/PostGIS queries, Kakao Maps or login, API route handlers) so the wording can name it

## Sources

- [Pretendard font and its dynamic-subset builds](https://github.com/orioncactus/pretendard)
- [landonorris.com](https://landonorris.com/), the style reference you named

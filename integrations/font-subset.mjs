// Build-time Pretendard subsetting.
// After `astro build`, collect the characters each language's pages actually render,
// write one small hashed woff2 per language, and point those pages at it.
// In dev, the placeholder URL serves the full font so pages look right while editing.
import { createHash } from 'node:crypto';
import { readFile, writeFile, readdir, mkdir, appendFile } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const PLACEHOLDER = '/fonts/pretendard-site.woff2';
const SOURCE = fileURLToPath(new URL('../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2', import.meta.url));
// Always include printable ASCII and common punctuation so small copy edits never fall back.
const BASE_CHARS = String.fromCharCode(...Array.from({ length: 95 }, (_, i) => i + 32)) + '·–—‘’“”…©→←↗•×';
const WEIGHTS = { min: 400, max: 800 };
const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힣]/;

async function htmlFiles(dir) {
	const out = [];
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const p = join(dir, entry.name);
		if (entry.isDirectory()) out.push(...(await htmlFiles(p)));
		else if (entry.name.endsWith('.html')) out.push(p);
	}
	return out;
}

const decode = (s) =>
	s
		.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
		.replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
		.replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, n) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' })[n]);

/** Visible text only: drop head, scripts, styles and tags. SVG <text> is kept because diagrams use the font. */
function visibleText(html) {
	const body = html.replace(/^[\s\S]*?<body[^>]*>/i, '');
	return decode(
		body
			.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
			.replace(/<[^>]+>/g, ' '),
	);
}

export default function fontSubset() {
	return {
		name: 'font-subset',
		hooks: {
			'astro:server:setup': ({ server }) => {
				server.middlewares.use(PLACEHOLDER, (_req, res) => {
					res.setHeader('Content-Type', 'font/woff2');
					createReadStream(SOURCE).pipe(res);
				});
			},
			'astro:build:done': async ({ dir, logger }) => {
				const outDir = fileURLToPath(dir);
				const files = await htmlFiles(outDir);
				const pages = await Promise.all(files.map(async (file) => ({ file, html: await readFile(file, 'utf8') })));

				// Group characters by <html lang>.
				const byLang = new Map();
				for (const page of pages) {
					page.lang = (page.html.match(/<html[^>]*\blang="([^"]+)"/i) || [, 'en'])[1];
					const set = byLang.get(page.lang) ?? new Set(BASE_CHARS);
					for (const ch of visibleText(page.html)) {
						if (/\s/.test(ch)) continue;
						// Hangul only goes into the Korean font. Korean snippets on English pages
						// (the language link, the 404 line) fall back to the system font.
						if (page.lang !== 'ko' && HANGUL.test(ch)) continue;
						set.add(ch);
					}
					byLang.set(page.lang, set);
				}

				const source = await readFile(SOURCE);
				await mkdir(join(outDir, 'fonts'), { recursive: true });
				const urlByLang = new Map();
				for (const [lang, chars] of byLang) {
					const text = [...chars].sort().join('');
					const font = await subsetFont(source, text, { targetFormat: 'woff2', variationAxes: { wght: WEIGHTS } });
					const hash = createHash('sha256').update(font).digest('hex').slice(0, 10);
					const url = `/fonts/pretendard-${lang}.${hash}.woff2`;
					await writeFile(join(outDir, url), font);
					urlByLang.set(lang, url);
					logger.info(`${lang}: ${chars.size} chars -> ${url} (${(font.length / 1024).toFixed(1)} KB)`);
				}

				for (const page of pages) {
					if (!page.html.includes(PLACEHOLDER)) continue;
					await writeFile(page.file, page.html.replaceAll(PLACEHOLDER, urlByLang.get(page.lang)));
				}

				// Hashed font files never change, so cache them for a year.
				await appendFile(join(outDir, '_headers'), '\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n');
			},
		},
	};
}

// Photography gallery data, read at build time.
// Photos: src/assets/photography/<category>/<file>, found automatically (the folder is the category).
// Instagram fan cards: src/assets/photography-cards/<file>, in file-name order (1 = left, middle = top card).
// Reels: public/reels/<name>.mp4 with a poster public/reels/<name>.jpg, also found automatically.
// Optional details (alt text, captions, order, reel titles): src/data/photography.json.
// See src/assets/photography/README.md.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import type { ImageMetadata } from 'astro';
import { z } from 'astro/zod';
import raw from '../data/photography.json';
import { metadata, videoHasLocation } from './media-metadata.mjs';
import type { Locale } from '../i18n/utils';

const PHOTO_DIR = 'src/assets/photography';
const CARD_DIR = 'src/assets/photography-cards';
const REEL_DIR = 'public/reels';
const PHOTO_EXT = ['.jpg', '.jpeg', '.png', '.webp'];
const MAX_REEL = 25 * 1024 * 1024; // Cloudflare Pages per-file limit

const modules = import.meta.glob<{ default: ImageMetadata }>(
	'/src/assets/photography/*/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
	{ eager: true },
);
const cardModules = import.meta.glob<{ default: ImageMetadata }>(
	'/src/assets/photography-cards/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
	{ eager: true },
);

// A field can be one string for both languages, or { en, ko }.
const text = z.union([z.string(), z.object({ en: z.string(), ko: z.string() })]);
export type Text = z.infer<typeof text>;
const schema = z.object({
	// Chapters of the gallery, one per folder: label, optional one-line intro, optional badge
	// (e.g. a competition result). Their order here is the order on the page.
	categories: z
		.record(z.string(), z.object({ en: z.string(), ko: z.string(), intro: text.optional(), badge: text.optional(), compact: z.boolean().default(false) }))
		.default({}),
	photos: z
		.record(
			z.string(),
			z.object({
				alt: z.object({ en: z.string(), ko: z.string() }).optional(),
				caption: text.optional(),
				event: text.optional(),
				date: text.optional(), // shown next to the event, e.g. "2026" or "Easter 2026"
				featured: z.boolean().default(false),
				order: z.number().optional(),
			}),
		)
		.default({}),
	reels: z.array(z.object({ file: z.string(), title: text, caption: text.optional() })).default([]),
	// Awards, listed under the page intro (e.g. a competition placing). Optional `url`, e.g. a
	// certificate, turns the line into a link.
	awards: z.array(z.object({ text, url: z.url().optional() })).default([]),
	// Instagram profiles linked under the grid ("More on Instagram"), in this order.
	instagram: z.array(z.url()).default([]),
});

export const pick = (v: Text | undefined, locale: Locale) => (v === undefined ? undefined : typeof v === 'string' ? v : v[locale]);

export type Photo = {
	id: string; // "<category>/<file>"
	category: string;
	image: ImageMetadata;
	alt: Record<Locale, string>;
	caption?: Text;
	event?: Text;
	date?: Text;
	featured: boolean;
};
export type Reel = { name: string; src: string; poster: string; title: Text; caption?: Text };
export type Category = { id: string; label: Record<Locale, string>; intro?: Text; badge?: Text; compact: boolean };
export type Gallery = { categories: Category[]; photos: Photo[]; cards: ImageMetadata[]; reels: Reel[]; instagram: string[]; awards: { text: Text; url?: string }[] };

const titleCase = (s: string) => s.replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

function checkClean(path: string) {
	let found: string[];
	try {
		found = metadata(readFileSync(path)).found;
	} catch (e) {
		throw new Error(`[photography] ${path}: ${(e as Error).message}`);
	}
	if (found.length) {
		throw new Error(
			`[photography] ${path} still contains private metadata (${[...new Set(found)].join(', ')}), such as GPS location.\n` +
				`  The repo is public: run  npm run strip-exif  before building or committing.`,
		);
	}
}

function load(): Gallery {
	const data = schema.parse(raw);

	// Anything in the photo folders that the gallery cannot use is an error, not silently skipped.
	const folders = existsSync(PHOTO_DIR) ? readdirSync(PHOTO_DIR, { withFileTypes: true }).filter((d) => d.isDirectory()) : [];
	for (const dir of folders) {
		for (const f of readdirSync(join(PHOTO_DIR, dir.name))) {
			if (f === '.gitkeep' || f.startsWith('.')) continue;
			if (!PHOTO_EXT.includes(extname(f).toLowerCase())) {
				throw new Error(`[photography] ${PHOTO_DIR}/${dir.name}/${f}: unsupported file. Use JPEG, PNG or WebP (export HEIC/AVIF/RAW as JPEG).`);
			}
		}
	}

	const labelOf = (id: string) => { const c = data.categories[id]; return c ? { en: c.en, ko: c.ko } : { en: titleCase(id), ko: titleCase(id) }; };

	const photos = Object.entries(modules).map(([key, mod]) => {
		const path = key.slice(1);
		checkClean(path);
		const category = key.split('/').at(-2)!;
		const file = basename(key);
		const meta = data.photos[`${category}/${file}`] ?? data.photos[file] ?? { featured: false };
		const label = labelOf(category);
		const ev = (l: Locale) => pick(meta.event, l);
		return {
			photo: {
				id: `${category}/${file}`,
				category,
				image: mod.default,
				alt: meta.alt ?? {
					en: ev('en') ? `Photo from ${ev('en')}` : `${label.en} photo`,
					ko: ev('ko') ? `${ev('ko')} 현장 사진` : `${label.ko} 사진`,
				},
				caption: meta.caption,
				event: meta.event,
				date: meta.date,
				featured: meta.featured,
			} satisfies Photo,
			order: meta.order ?? Infinity,
			mtime: statSync(path).mtimeMs,
			file,
		};
	});
	// Featured first, then `order`, then newest file first (file name as a tiebreak).
	photos.sort(
		(a, b) =>
			Number(b.photo.featured) - Number(a.photo.featured) ||
			a.order - b.order ||
			b.mtime - a.mtime ||
			b.file.localeCompare(a.file),
	);

	// Categories: the folders that hold photos, in the order of `categories` in the JSON, then A to Z.
	const known = Object.keys(data.categories);
	const used = [...new Set(photos.map((p) => p.photo.category))].sort((a, b) => {
		const ia = known.indexOf(a), ib = known.indexOf(b);
		return (ia < 0 ? Infinity : ia) - (ib < 0 ? Infinity : ib) || a.localeCompare(b);
	});

	// Reels: every .mp4 in public/reels, listed ones first in the JSON's order, the rest newest first.
	const mp4s = existsSync(REEL_DIR) ? readdirSync(REEL_DIR).filter((f) => extname(f).toLowerCase() === '.mp4') : [];
	const names = mp4s.map((f) => basename(f, extname(f)));
	for (const r of data.reels) {
		if (!names.includes(r.file.replace(/\.mp4$/i, ''))) throw new Error(`[photography] photography.json lists reel "${r.file}", but ${REEL_DIR}/${r.file.replace(/\.mp4$/i, '')}.mp4 does not exist.`);
	}
	const listed = data.reels.map((r) => r.file.replace(/\.mp4$/i, ''));
	const ordered = [
		...listed,
		...names.filter((n) => !listed.includes(n)).sort((a, b) => statSync(join(REEL_DIR, `${b}.mp4`)).mtimeMs - statSync(join(REEL_DIR, `${a}.mp4`)).mtimeMs),
	];
	const reels: Reel[] = ordered.map((name) => {
		const file = mp4s[names.indexOf(name)];
		const video = join(REEL_DIR, file);
		const size = statSync(video).size;
		if (size > MAX_REEL) throw new Error(`[photography] ${video} is ${(size / 2 ** 20).toFixed(1)} MiB; Cloudflare Pages allows 25 MiB per file. Compress it (see the README).`);
		if (videoHasLocation(readFileSync(video))) throw new Error(`[photography] ${video} contains a GPS location. Re-encode it with -map_metadata -1 (see the README).`);
		const poster = ['.jpg', '.jpeg', '.webp'].map((e) => join(REEL_DIR, name + e)).find(existsSync);
		if (!poster) throw new Error(`[photography] ${video} has no poster. Add ${REEL_DIR}/${name}.jpg (see the README for the ffmpeg command).`);
		checkClean(poster);
		const meta = data.reels.find((r) => r.file.replace(/\.mp4$/i, '') === name);
		return {
			name,
			src: `/reels/${encodeURIComponent(file)}`,
			poster: `/reels/${encodeURIComponent(basename(poster))}`,
			title: meta?.title ?? titleCase(name),
			caption: meta?.caption,
		};
	});

	// Fan cards: their own folder, sorted by file name with numbers in order (2 before 10).
	const cards = Object.entries(cardModules)
		.sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))
		.map(([key, mod]) => {
			checkClean(join(CARD_DIR, basename(key)));
			return mod.default;
		});

	return { cards, categories: used.map((id) => ({ id, label: labelOf(id), intro: data.categories[id]?.intro, badge: data.categories[id]?.badge, compact: data.categories[id]?.compact ?? false })), photos: photos.map((p) => p.photo), reels, instagram: data.instagram, awards: data.awards };
}

let cache: Gallery | undefined;
export const getGallery = () => (cache ??= load());

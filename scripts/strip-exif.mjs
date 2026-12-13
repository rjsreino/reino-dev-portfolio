#!/usr/bin/env node
// Removes EXIF (GPS, camera serials, dates), XMP, IPTC and comments from the source photos in
// src/assets/photography and the reel posters in public/reels, in place and losslessly.
// The repo is public, so run this before every commit that adds photos:  npm run strip-exif
// (The build refuses to run while a photo still carries metadata.)
// Pass file or folder paths to clean something else:  npm run strip-exif -- path/to/photo.jpg
import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import { join, extname, relative } from 'node:path';
import { metadata, videoHasLocation } from '../src/lib/media-metadata.mjs';

const PHOTO = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const VIDEO = new Set(['.mp4', '.mov', '.m4v']);
const targets = process.argv.slice(2);
if (!targets.length) targets.push('src/assets/photography', 'src/assets/photography-cards', 'public/reels');

async function* walk(path) {
	const s = await stat(path).catch(() => null);
	if (!s) return;
	if (s.isFile()) yield path;
	else for (const e of await readdir(path)) yield* walk(join(path, e));
}

let cleaned = 0;
let problems = 0;
for (const target of targets) {
	for await (const file of walk(target)) {
		const ext = extname(file).toLowerCase();
		const name = relative(process.cwd(), file);
		if (VIDEO.has(ext)) {
			if (videoHasLocation(await readFile(file))) {
				problems++;
				console.log(`✗ ${name}: has a GPS location. Re-encode it with the ffmpeg command in src/assets/photography/README.md (-map_metadata -1).`);
			}
			continue;
		}
		if (!PHOTO.has(ext)) {
			if (['.heic', '.heif', '.avif', '.tif', '.tiff', '.dng'].includes(ext)) {
				problems++;
				console.log(`✗ ${name}: export it as JPEG (or PNG/WebP) first.`);
			}
			continue;
		}
		try {
			const { found, data } = metadata(await readFile(file), true);
			if (!found.length || !data) continue;
			await writeFile(file, data);
			cleaned++;
			console.log(`✓ ${name}: removed ${[...new Set(found)].join(', ')}`);
		} catch (e) {
			problems++;
			console.log(`✗ ${name}: ${(e).message}`);
		}
	}
}
console.log(cleaned ? `Cleaned ${cleaned} file(s).` : 'No metadata found.');
if (problems) process.exitCode = 1;

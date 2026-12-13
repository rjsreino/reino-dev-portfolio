# Photography gallery: how to add photos and reels

The page is `/photography` (Korean: `/ko/photography`). Everything here is found automatically:
you never need to edit code to add a photo or a reel.

**The photos are not in Git.** `.gitignore` keeps every file in the category folders and in
`src/assets/photography-cards/` out of the public repo; only the empty folders (`.gitkeep`) are
committed. Deploys are uploaded from this machine (`npm run build`, then `wrangler pages deploy`),
so the live site has them. A fresh clone or CI builds the page without them (empty state), so
keep your own backup of these folders. Anything on the live site can still be downloaded by
visitors; this only keeps the full-size files and the repo history private.

## Add photos

1. Drop JPEG, PNG or WebP files into a category folder:

   ```
   src/assets/photography/events/
   src/assets/photography/people/
   src/assets/photography/details/
   ```

   Export HEIC/AVIF/RAW as JPEG first. Use full-size exports (2000 px+ on the long edge is
   plenty): the build makes the AVIF/WebP sizes itself.

2. **Strip the metadata** (GPS location, camera serial, dates). The repo is public, so
   anything committed is readable by anyone, forever:

   ```
   npm run strip-exif
   ```

   It is lossless (only metadata blocks are removed, the image data is untouched) and keeps
   the photo's rotation. The build refuses to run while any photo still carries metadata.

3. `npm run build`, check, commit.

**How the page shows them:** one long strip, a chapter per folder. On desktop the strip
slides sideways as you scroll down; on phones it is a swipe row. The layout (large single,
stacked pair, small offset single) is worked out from each photo's shape, so there is nothing
to arrange by hand. Aim for your best 12–20 photos rather than everything.

**Chapters:** each folder is a chapter. Create a new folder (e.g. `src/assets/photography/sports/`)
for a new one. In `src/data/photography.json` → `categories` you can give it EN/KO labels, a
one-line `intro` and an optional `badge` (a lime pill above the heading). The order of
`categories` is the chapter order; folders not listed come last, labelled with the folder name.

```json
"categories": {
  "competition": {
    "en": "Competition", "ko": "공모전",
    "intro": { "en": "My entry to ...", "ko": "..." },
    "badge": { "en": "Finalist · 2019", "ko": "결선 진출 · 2019" }
  }
}
```

`"compact": true` makes a chapter discreet: a smaller heading and every photo small. The
competition chapter uses it, with its result as the badge.

**Awards** (`"awards"` in the JSON) are listed under the page intro, so a result is visible
without scrolling to its photos. Currently: 3rd place, ASA League 2021 Photography Competition.
Add `"url": "https://..."` next to an award's `text` to link it (e.g. to the certificate).

**Competition photos:** put the 7 entries in `src/assets/photography/competition/`, run
`npm run strip-exif`, build. The chapter appears (last in the strip) once the folder has photos;
add per-photo details under `photos` if you like, e.g. `"event": "ASA League 2021"`.

**Order inside a chapter:** featured photos first, then by `order` (lower first), then newest
file first.

## Alt text, captions, featured (optional)

Edit `src/data/photography.json`. Key each photo by its file name (or `category/file name`
when two folders share a name):

```json
"photos": {
  "DSC_0412.jpg": {
    "alt": { "en": "Speaker on stage under blue light", "ko": "푸른 조명 아래 무대 위 연사" },
    "caption": { "en": "Opening keynote", "ko": "개막 기조연설" },
    "event": "PyCon Korea 2026",
    "date": { "en": "Easter 2026", "ko": "2026 부활절" },
    "featured": true,
    "order": 1
  }
}
```

- Every field is optional. `caption`, `event` and `date` take one string for both languages
  or `{ "en", "ko" }`.
- `event` and `date` form the small label above the photo ("PyCon Korea 2026 · Easter 2026");
  the caption shows in the large view.
- Without `alt`, the photo gets a generic one ("Photo from <event>" or "Events photo"). Real
  alt text is better: describe what is in the picture.
- The first `featured` photo is also the page's social preview image (cropped to 1200×630).

## Instagram links

Under the grid, a line links to Instagram profiles (shown as `@handle`). Edit the list in
`src/data/photography.json`; an empty list hides the line:

```json
"instagram": ["https://www.instagram.com/abbayouthbarat/", "https://www.instagram.com/gbi_seoul"]
```

### Fan cards

Above the links sits a fan of photo cards. Put the cards in `src/assets/photography-cards/`;
they are used in file-name order, left to right (`1.jpg` is the left card, the middle file is
the top card). Five cards make the full fan, three a small one. A JPEG around 1200 px tall is
plenty (they show at 400 px). Run `npm run strip-exif` after adding them, like the photos.
With fewer than three files the fan uses gallery photos instead, portraits first.

## Add reels (optional)

The Reels section only appears when `public/reels/` holds at least one video. Reels live in `public/reels/` as a pair with the same name:

```
public/reels/conference-recap.mp4
public/reels/conference-recap.jpg   ← poster frame
```

Cloudflare Pages refuses files over **25 MiB**, and phones write a GPS location into videos.
Compress to 1080×1920 H.264 (aim for under ~15 MB) and drop all metadata:

```
ffmpeg -i input.mov -vf "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2" -c:v libx264 -preset slow -crf 26 -maxrate 4M -bufsize 8M -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart -map_metadata -1 public/reels/conference-recap.mp4
```

If the result is still over ~15 MB, raise `-crf` (28, 30) or lower `-maxrate`.

Poster frame (from the 1-second mark, 540×960 keeps it light, about 40–80 KB):

```
ffmpeg -ss 1 -i public/reels/conference-recap.mp4 -frames:v 1 -vf scale=540:960 -q:v 4 -map_metadata -1 public/reels/conference-recap.jpg
```

Titles and captions (optional; reels not listed are shown newest first with the file name as
title). The list order is the display order:

```json
"reels": [
  { "file": "conference-recap", "title": { "en": "Conference recap", "ko": "컨퍼런스 하이라이트" }, "caption": "30 s, Instagram" }
]
```

The build fails, with a message saying what to do, if a reel is over 25 MiB, has no poster, or
still holds a GPS location.

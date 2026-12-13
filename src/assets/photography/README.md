# Photography gallery: how to add photos and reels

The page is `/photography` (Korean: `/ko/photography`). Everything here is found automatically:
you never need to edit code to add a photo or a reel.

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

**New category:** create a new folder (e.g. `src/assets/photography/sports/`). It shows up as
a filter button once it holds a photo. To give it proper EN/KO labels and a position in the
filter row, add it to `categories` in `src/data/photography.json` (otherwise the label is the
folder name).

**Order:** featured photos first, then by `order` (lower first), then newest file first.
Note the grid fills column by column (CSS columns), so the order reads top to bottom.

## Alt text, captions, featured (optional)

Edit `src/data/photography.json`. Key each photo by its file name (or `category/file name`
when two folders share a name):

```json
"photos": {
  "DSC_0412.jpg": {
    "alt": { "en": "Speaker on stage under blue light", "ko": "푸른 조명 아래 무대 위 연사" },
    "caption": { "en": "Opening keynote", "ko": "개막 기조연설" },
    "event": "PyCon Korea 2026",
    "featured": true,
    "order": 1
  }
}
```

- Every field is optional. `caption` and `event` take one string for both languages or
  `{ "en", "ko" }`.
- Without `alt`, the photo gets a generic one ("Photo from <event>" or "Events photo"). Real
  alt text is better: describe what is in the picture.
- The first `featured` photo is also the page's social preview image (cropped to 1200×630).

## Instagram links

Under the grid, a line links to Instagram profiles (shown as `@handle`). Edit the list in
`src/data/photography.json`; an empty list hides the line:

```json
"instagram": ["https://www.instagram.com/abbayouthbarat/", "https://www.instagram.com/gbi_seoul"]
```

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

## Remove the placeholders

The sample images are all named `placeholder-*`:

```
rm src/assets/photography/*/placeholder-*
```

Then delete the `placeholder-*` entries under `photos` in `src/data/photography.json`.
With no photos the page shows an empty state.

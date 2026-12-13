// Finds and removes private metadata (EXIF with GPS, XMP, IPTC, comments) from photo files,
// losslessly: the image data is copied byte for byte, only metadata blocks are dropped.
// Zero dependencies. Used by scripts/strip-exif.mjs (to clean source files before committing)
// and by src/lib/photography.ts (the build fails if a photo or poster still carries metadata).
//
// Supported: JPEG, PNG, WebP. A JPEG's EXIF orientation is kept, as a minimal EXIF block that
// holds nothing else, so phone photos still display upright.

const ascii = (buf, start, len) => String.fromCharCode(...buf.subarray(start, start + len));

/** EXIF orientation (1 to 8) from a JPEG APP1 payload, or 1. */
function exifOrientation(payload) {
	if (ascii(payload, 0, 6) !== 'Exif\0\0') return 1;
	const tiff = payload.subarray(6);
	const le = ascii(tiff, 0, 2) === 'II';
	const dv = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
	if (tiff.length < 8) return 1;
	const ifd = dv.getUint32(4, le);
	if (ifd + 2 > tiff.length) return 1;
	const n = dv.getUint16(ifd, le);
	for (let i = 0; i < n; i++) {
		const at = ifd + 2 + i * 12;
		if (at + 12 > tiff.length) break;
		if (dv.getUint16(at, le) === 0x0112) {
			const v = dv.getUint16(at + 8, le);
			return v >= 1 && v <= 8 ? v : 1;
		}
	}
	return 1;
}

/** An APP1 segment whose EXIF holds only the orientation tag. */
function orientationSegment(orientation) {
	const body = Buffer.from([
		...Buffer.from('Exif\0\0', 'latin1'),
		0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, // TIFF header, little endian, IFD0 at 8
		0x01, 0x00, // one entry
		0x12, 0x01, 0x03, 0x00, 0x01, 0x00, 0x00, 0x00, orientation, 0x00, 0x00, 0x00, // Orientation, SHORT, 1
		0x00, 0x00, 0x00, 0x00, // no next IFD
	]);
	const len = body.length + 2;
	return Buffer.concat([Buffer.from([0xff, 0xe1, len >> 8, len & 0xff]), body]);
}
const isOrientationOnly = (payload) => {
	const o = exifOrientation(payload);
	return orientationSegment(o).subarray(4).equals(payload);
};

// JPEG markers that carry metadata: APP1 (EXIF, XMP), APP12 (Ducky), APP13 (IPTC/Photoshop), COM.
const JPEG_META = new Map([[0xe1, 'EXIF/XMP'], [0xec, 'APP12'], [0xed, 'IPTC'], [0xfe, 'comment']]);
const PNG_META = new Set(['eXIf', 'tEXt', 'zTXt', 'iTXt', 'tIME']);
const WEBP_META = new Set(['EXIF', 'XMP ']);

function jpeg(buf, strip) {
	const found = [];
	const out = [buf.subarray(0, 2)];
	let orientation = 1;
	let i = 2;
	while (i + 4 <= buf.length) {
		if (buf[i] !== 0xff) throw new Error('not a valid JPEG segment');
		const marker = buf[i + 1];
		if (marker === 0xd9 || marker === 0xda) {
			// End of image, or start of scan: the rest is image data, copied as is.
			out.push(buf.subarray(i));
			i = buf.length;
			break;
		}
		const len = buf.readUInt16BE(i + 2);
		const seg = buf.subarray(i, i + 2 + len);
		const payload = seg.subarray(4);
		if (JPEG_META.has(marker)) {
			const harmless = marker === 0xe1 && isOrientationOnly(payload);
			if (!harmless) found.push(JPEG_META.get(marker));
			if (marker === 0xe1 && ascii(payload, 0, 6) === 'Exif\0\0') orientation = exifOrientation(payload);
		} else {
			out.push(seg);
		}
		i += 2 + len;
	}
	if (!strip) return { found };
	// Put the orientation back right after SOI/APP0 so the photo keeps displaying upright.
	if (orientation !== 1) out.splice(out[1] && out[1][1] === 0xe0 ? 2 : 1, 0, orientationSegment(orientation));
	return { found, data: Buffer.concat(out) };
}

function png(buf, strip) {
	const found = [];
	const out = [buf.subarray(0, 8)];
	let i = 8;
	while (i + 12 <= buf.length) {
		const len = buf.readUInt32BE(i);
		const type = ascii(buf, i + 4, 4);
		const chunk = buf.subarray(i, i + 12 + len);
		if (PNG_META.has(type)) found.push(type);
		else out.push(chunk);
		i += 12 + len;
	}
	return strip ? { found, data: Buffer.concat(out) } : { found };
}

function webp(buf, strip) {
	const found = [];
	const out = [];
	let i = 12;
	while (i + 8 <= buf.length) {
		const type = ascii(buf, i, 4);
		const len = buf.readUInt32LE(i + 4);
		const chunk = Buffer.from(buf.subarray(i, i + 8 + len + (len & 1)));
		if (WEBP_META.has(type)) found.push(type.trim());
		else {
			if (type === 'VP8X') chunk[8] &= ~0x0c; // clear the EXIF and XMP flags
			out.push(chunk);
		}
		i += 8 + len + (len & 1);
	}
	if (!strip) return { found };
	const body = Buffer.concat(out);
	const head = Buffer.alloc(12);
	head.write('RIFF', 0, 'latin1');
	head.writeUInt32LE(body.length + 4, 4);
	head.write('WEBP', 8, 'latin1');
	return { found, data: Buffer.concat([head, body]) };
}

/**
 * @param {Buffer} buf file contents
 * @param {boolean} [strip] also return the cleaned file as `data`
 * @returns {{ found: string[], data?: Buffer }} the metadata blocks present (empty when clean)
 */
export function metadata(buf, strip = false) {
	if (buf[0] === 0xff && buf[1] === 0xd8) return jpeg(buf, strip);
	if (ascii(buf, 1, 3) === 'PNG') return png(buf, strip);
	if (ascii(buf, 0, 4) === 'RIFF' && ascii(buf, 8, 4) === 'WEBP') return webp(buf, strip);
	throw new Error('unsupported format (use JPEG, PNG or WebP)');
}

/**
 * Does an MP4/MOV carry a location? Phones write it as a `©xyz` atom (or ISO 6709 location keys).
 * @param {Buffer} buf
 */
export function videoHasLocation(buf) {
	return buf.includes(Buffer.from([0xa9, 0x78, 0x79, 0x7a])) || buf.includes(Buffer.from('com.apple.quicktime.location.ISO6709', 'latin1'));
}

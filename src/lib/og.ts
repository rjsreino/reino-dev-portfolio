// Build-time Open Graph images (1200x630 PNG) with satori + resvg. No runtime cost.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const FONT_DIR = join(process.cwd(), 'node_modules/pretendard/dist/public/static');
let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 700 | 800; style: 'normal' }[]> | undefined;
const loadFonts = () =>
	(fonts ??= Promise.all(
		([['Regular', 400], ['Bold', 700], ['ExtraBold', 800]] as const).map(async ([file, weight]) => ({
			name: 'Pretendard',
			data: await readFile(join(FONT_DIR, `Pretendard-${file}.otf`)),
			weight,
			style: 'normal' as const,
		})),
	));

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({ type, props: { style, children } });

export type OgInput = {
	lang: 'en' | 'ko';
	kicker: string; // small lime label, e.g. "Portfolio" or "Case study"
	title: string; // big line
	subtitle: string; // one or two lines under it
	footer: string; // bottom-left line
};

export async function renderOg({ lang, kicker, title, subtitle, footer }: OgInput): Promise<Buffer> {
	const ko = lang === 'ko';
	// Plain flex column (satori's absolute positioning is unreliable): content, spacer, footer, lime bar.
	const tree = h(
		'div',
		{ width: '1200px', height: '630px', display: 'flex', flexDirection: 'column', background: '#0b0b0c', color: '#f5f5f2', fontFamily: 'Pretendard' },
		[
			h('div', { display: 'flex', flexDirection: 'column', flexGrow: 1, padding: '72px 80px 48px' }, [
				h('div', { display: 'flex' }, [
					h('div', { background: '#c6f432', color: '#0b0b0c', fontSize: '26px', fontWeight: 800, padding: '6px 20px', borderRadius: '999px' }, kicker),
				]),
				h('div', { fontSize: title.length > 14 ? '96px' : '128px', fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.02, marginTop: '40px' }, title),
				h('div', { fontSize: '38px', fontWeight: 400, color: '#c9c9cf', lineHeight: ko ? 1.5 : 1.35, marginTop: '24px', maxWidth: '1000px', wordBreak: ko ? 'keep-all' : 'normal' }, subtitle),
				h('div', { flexGrow: 1 }),
				h('div', { fontSize: '26px', fontWeight: 700, color: '#f5f5f2' }, footer),
			]),
			h('div', { width: '1200px', height: '18px', background: '#c6f432' }),
		],
	);
	const svg = await satori(tree as never, { width: 1200, height: 630, fonts: await loadFonts() });
	return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}

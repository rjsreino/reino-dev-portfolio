// /og/en.png, /og/ko.png, /og/en-<slug>.png, /og/ko-<slug>.png, /og/<lang>-photography.png
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { profiles } from '../../data/profile';
import { strings, type Locale } from '../../i18n/utils';
import { renderOg, type OgInput } from '../../lib/og';

export const getStaticPaths = (async () => {
	const locales: Locale[] = ['en', 'ko'];
	const paths: { params: { key: string }; props: OgInput }[] = locales.map((lang) => ({
		params: { key: lang },
		props: { lang, kicker: strings[lang].og.portfolio, title: profiles[lang].name, subtitle: profiles[lang].role, footer: strings[lang].og.footerHome },
	}));
	// Photography page fallback card (used when no photo is marked "featured").
	for (const lang of locales) {
		paths.push({
			params: { key: `${lang}-photography` },
			props: { lang, kicker: strings[lang].og.photography, title: strings[lang].photo.title, subtitle: strings[lang].photo.intro, footer: `${profiles[lang].name} · ${profiles[lang].role}` },
		});
	}
	const cases = await getCollection('projects', (p) => p.data.caseStudy);
	for (const p of cases) {
		const [lang, slug] = p.id.split('/') as [Locale, string];
		paths.push({
			params: { key: `${lang}-${slug}` },
			props: { lang, kicker: strings[lang].og.caseStudy, title: p.data.title, subtitle: p.data.summary, footer: `${profiles[lang].name} · ${profiles[lang].role}` },
		});
	}
	return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
	new Response(new Uint8Array(await renderOg(props as OgInput)), { headers: { 'Content-Type': 'image/png' } });

// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fontSubset from './integrations/font-subset.mjs';

// https://astro.build/config
export default defineConfig({
	site: 'https://reino-dev-portfolio.pages.dev',
	build: { inlineStylesheets: 'always' },
	i18n: {
		defaultLocale: 'en',
		locales: ['en', 'ko'],
		routing: { prefixDefaultLocale: false },
	},
	integrations: [
		// Sitemap with en/ko alternates for each page pair; the 404 page is left out.
		sitemap({
			i18n: { defaultLocale: 'en', locales: { en: 'en', ko: 'ko' } },
			filter: (page) => !page.includes('/404'),
		}),
		fontSubset(),
	],
});

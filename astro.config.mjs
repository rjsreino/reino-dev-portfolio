// @ts-check
import { defineConfig } from 'astro/config';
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
	integrations: [fontSubset()],
});

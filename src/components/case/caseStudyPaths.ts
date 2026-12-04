import { getCollection } from 'astro:content';
import type { Locale } from '../../i18n/utils';

/** Static paths for /projects/<slug>/ in one language: flagship-first, only projects with caseStudy: true. */
export async function caseStudyPaths(locale: Locale) {
	const all = await getCollection('projects', (p) => p.id.startsWith(`${locale}/`) && p.data.caseStudy);
	const sorted = all.sort((a, b) => a.data.order - b.data.order);
	return sorted.map((entry) => ({
		params: { slug: entry.id.split('/')[1] },
		props: { entry, others: sorted.filter((o) => o.id !== entry.id) },
	}));
}

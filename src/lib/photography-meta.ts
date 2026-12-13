// <title>, description, Open Graph and structured data for /photography and /ko/photography.
import { getImage } from 'astro:assets';
import { getGallery } from './photography';
import { profiles } from '../data/profile';
import { strings, type Locale } from '../i18n/utils';

export async function photographyMeta(locale: Locale, site: URL) {
	const t = strings[locale].photo;
	const path = locale === 'ko' ? '/ko/photography/' : '/photography/';
	// OG image: the first featured photo, cropped to 1200x630 (metadata stripped by the image
	// service). With none featured, the generated /og/<locale>-photography.png card.
	const featured = getGallery().photos.find((p) => p.featured);
	const og = featured && (await getImage({ src: featured.image, width: 1200, height: 630, fit: 'cover', format: 'jpg', quality: 82 }));
	return {
		title: t.metaTitle,
		description: t.description,
		ogKey: `${locale}-photography`,
		ogImage: og ? { src: og.src, alt: featured.alt[locale], width: Number(og.attributes.width), height: Number(og.attributes.height) } : undefined,
		jsonLd: {
			'@context': 'https://schema.org',
			'@type': 'ImageGallery',
			name: t.title,
			description: t.description,
			url: new URL(path, site).href,
			inLanguage: locale,
			author: { '@type': 'Person', name: profiles[locale].name, url: new URL(locale === 'ko' ? '/ko/' : '/', site).href },
		},
	};
}

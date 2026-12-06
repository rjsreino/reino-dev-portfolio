// Site-wide settings for SEO. The site URL itself lives in astro.config.mjs (`site`).

/**
 * Search console verification codes. Paste only the code (the `content` value of the
 * meta tag each service gives you); empty strings render nothing.
 * - Google Search Console: add a "URL prefix" property, choose "HTML tag".
 * - Naver Search Advisor (서치어드바이저): 사이트 등록 → "HTML 태그".
 */
export const verification = {
	google: 'G1EGks-jgWBwkpvORsDkko_jmyaKNoftThisrR-kj9c',
	naver: '694a12ae640882b151e48011b58c53a8d2019da8',
};

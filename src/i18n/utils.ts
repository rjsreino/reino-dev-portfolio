import en from './en.json';
import ko from './ko.json';

export type Locale = 'en' | 'ko';
// ko.json must have the same keys as en.json (checked by `satisfies`).
export const strings = { en, ko: ko satisfies typeof en } as const;

export function getLocale(pathname: string): Locale {
	return pathname === '/ko' || pathname.startsWith('/ko/') ? 'ko' : 'en';
}

/** Path of the same page in the other language. Plain links, never redirects. */
export function otherLocalePath(pathname: string): string {
	if (getLocale(pathname) === 'ko') {
		const rest = pathname.replace(/^\/ko/, '');
		return rest === '' ? '/' : rest;
	}
	return pathname === '/' ? '/ko/' : `/ko${pathname}`;
}

export function homePath(locale: Locale): string {
	return locale === 'ko' ? '/ko/' : '/';
}

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** `Mar 2024 – Aug 2024` in English, `2024.03 – 2024.08` in Korean. */
export function formatPeriod(locale: Locale, start?: string, end?: string): string {
	const one = (ym: string) => {
		if (ym === 'present') return locale === 'ko' ? '현재' : 'Present';
		const [y, m] = ym.split('-');
		return locale === 'ko' ? `${y}.${m}` : `${MONTHS_EN[Number(m) - 1]} ${y}`;
	};
	if (!start) return '';
	if (!end || end === start) return one(start);
	return `${one(start)} – ${one(end)}`;
}

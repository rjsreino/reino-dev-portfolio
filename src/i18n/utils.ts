import en from './en.json';
import ko from './ko.json';

export type Locale = 'en' | 'ko';
export const strings = { en, ko } as const;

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

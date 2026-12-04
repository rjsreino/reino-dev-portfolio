// Home page content that isn't a project. Public facts only: see the privacy rules in CLAUDE.md.
// Korean (`ko`) is added in step 4.
import type { Locale } from '../i18n/utils';

export type Entry = {
	kind: 'work' | 'education';
	title: string;
	org: string;
	place: string;
	start: string; // YYYY-MM
	end: string; // YYYY-MM or 'present'
	impact: string;
};

export type Profile = {
	name: string;
	role: string;
	positioning: string;
	about: string[];
	experience: Entry[];
	skills: { group: string; items: string[] }[];
	languages: string;
	email: string;
	github: string;
	linkedin: string;
};

const shared = {
	email: 'rjs.reino@gmail.com',
	github: 'https://github.com/rjsreino',
	linkedin: 'https://www.linkedin.com/in/reinojosephsetyawan/',
};

export const profiles: Partial<Record<Locale, Profile>> = {
	en: {
		...shared,
		name: 'Reino Joseph',
		role: 'Software engineer: mobile, full-stack and applied AI',
		positioning:
			'I build software that ships: a live iOS and Android app, payments in a production Laravel platform, and edge AI for visually impaired users. I have worked in teams in the Netherlands, Indonesia and Korea.',
		about: [
			'I am a recent Computer Science graduate from Sejong University in Seoul. My work spans front-end, UI/UX, back-end, data analysis and AI engineering, for clients in the Netherlands, Indonesia and Korea as well as my own projects.',
			'I like owning a feature from the Figma file to the production deploy. At Sprockler, a student redesign of the platform turned into a job offer, and I then built it in production, along with Stripe payments and failsafes for unreliable networks. I use AI coding agents such as Cursor and Antigravity every day, and I have trained models myself, from FinBERT to custom YOLOv8 detectors.',
			'Beyond code, I have done financial research at EY-Parthenon and analyzed 20,000+ job postings at PINTAR, and I want to keep working where tech meets consulting, finance and economics.',
			'Away from the keyboard I train for endurance: I finished the 2026 JTBC Seoul Marathon and I am working toward becoming a triathlete.',
			'I am looking for a software engineering role in Korea, and I am open to freelance and research projects.',
		],
		experience: [
			{ kind: 'education', title: 'BSc Computer Science', org: 'Sejong University', place: 'Seoul', start: '2022-09', end: '2026-08', impact: 'Foreign Scholarship for academic excellence, kept for all 8 semesters.' },
			{ kind: 'work', title: 'Software Engineer & UX Designer (contract)', org: 'Sprockler', place: 'The Hague', start: '2025-02', end: '2026-02', impact: 'Integrated Stripe billing into a live Laravel app and built failsafes that keep contracts from being lost during network drops.' },
			{ kind: 'work', title: 'Strategy & Transactions Intern', org: 'EY-Parthenon', place: 'Jakarta', start: '2025-07', end: '2025-08', impact: 'Led an in-house session that standardized data modeling practice (WACC, NWC) across analysts and interns.' },
			{ kind: 'education', title: 'Exchange, European Project Semester', org: 'The Hague University of Applied Sciences', place: 'The Hague', start: '2025-02', end: '2025-07', impact: 'Redesigned the Sprockler platform with a project team; the result led to a job offer.' },
			{ kind: 'work', title: 'Corporate Development Intern', org: 'PINTAR', place: 'Jakarta', start: '2024-07', end: '2024-08', impact: 'Built a Python scraper and database that analyzed 20,000+ job postings.' },
			{ kind: 'work', title: 'Student Intern', org: 'PT Murni Solusindo Nusantara', place: 'Jakarta', start: '2022-05', end: '2022-07', impact: 'Prepared client presentations on enterprise IT and customer experience software.' },
		],
		skills: [
			{ group: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'SQL', 'C'] },
			{ group: 'Frontend', items: ['React', 'Vue', 'Next.js', 'Tailwind CSS', 'SCSS', 'Figma'] },
			{ group: 'Mobile', items: ['React Native', 'Expo', 'Expo Router', 'EAS Build'] },
			{ group: 'Backend', items: ['Laravel', 'FastAPI', 'REST', 'WebSockets', 'PostgreSQL', 'Supabase', 'Stripe API'] },
			{ group: 'AI & data', items: ['PyTorch', 'Hugging Face Transformers', 'YOLOv8', 'scikit-learn', 'Pandas'] },
			{ group: 'Infra & tools', items: ['Docker', 'Linux', 'NGINX', 'Redis', 'Git', 'Cursor', 'Antigravity'] },
		],
		languages: 'English (fluent, IELTS 8.0) · Indonesian (native) · Korean (conversational) · Mandarin Chinese (basic)',
	},
};

// Home page content that isn't a project. Public facts only: see the privacy rules in CLAUDE.md.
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
	nameAlt?: string; // name in the other script, shown under the main name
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

export const profiles: Record<Locale, Profile> = {
	en: {
		...shared,
		name: 'Reino Joseph',
		role: 'Software engineer: mobile, full-stack and applied AI',
		positioning:
			'I build software that ships: a cross-platform app already in early use, payments in a production Laravel platform, and edge AI for visually impaired users. I have worked in teams in the Netherlands, Indonesia and Korea.',
		about: [
			'I am a recent Computer Science graduate from Sejong University in Seoul. My work spans front-end, UI/UX, back-end, data analysis and AI engineering, for clients in the Netherlands and Indonesia, in teams in Korea, and on my own projects.',
			'I like owning a feature from the Figma file to the production deploy. At Sprockler, a student redesign of the platform turned into a job offer, and I then built it in production, along with Stripe payments and failsafes for unreliable networks. I use AI coding agents such as Cursor and Antigravity every day, and I have trained models myself, from FinBERT to custom YOLOv8 detectors.',
			'Beyond code, I have done financial research at EY-Parthenon and analyzed 20,000+ job postings at PINTAR, and I want to keep working where tech meets consulting, finance and economics.',
			'Away from the keyboard I train for endurance: I finished the 2026 JTBC Seoul Marathon and I am working toward becoming a triathlete.',
			'I am based in Seoul and open to software engineering roles in Korea and abroad, as well as freelance and research projects.',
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
	ko: {
		...shared,
		name: 'Reino Joseph',
		nameAlt: '레이노 조셉',
		role: '소프트웨어 엔지니어 (모바일·풀스택·AI)',
		positioning:
			'출시까지 책임지는 개발자입니다. 초기 사용자가 쓰고 있는 크로스플랫폼 앱, 운영 중인 Laravel 플랫폼의 결제 기능, 시각장애인을 위한 엣지 AI를 만들었습니다. 네덜란드·인도네시아·한국의 팀과 함께 일했습니다.',
		about: [
			'세종대학교 컴퓨터공학과를 졸업했습니다. 프론트엔드, UI/UX, 백엔드, 데이터 분석, AI 엔지니어링을 두루 다루며 네덜란드·인도네시아 고객사 프로젝트, 한국에서의 팀 프로젝트, 개인 프로젝트를 진행해 왔습니다.',
			'Figma 디자인부터 실제 배포까지 기능 하나를 끝까지 맡는 일을 좋아합니다. Sprockler에서는 학생 프로젝트로 진행한 플랫폼 리디자인이 채용 제안으로 이어졌고, 합류 후 그 디자인을 실제 서비스에 구현하면서 Stripe 결제와 네트워크 장애에 대비한 안전장치도 개발했습니다. Cursor, Antigravity 같은 AI 코딩 에이전트를 매일 사용하며, FinBERT부터 커스텀 YOLOv8 탐지 모델까지 직접 학습시켜 본 경험이 있습니다.',
			'개발 외에도 EY-Parthenon에서 금융 리서치를, PINTAR에서 채용 공고 2만여 건 분석을 맡았습니다. 앞으로도 기술과 컨설팅·금융·경제가 만나는 영역에서 일하고 싶습니다.',
			'일과 별개로 지구력 운동을 꾸준히 합니다. 2026 JTBC 서울마라톤 풀코스를 완주했고, 지금은 트라이애슬론에 도전하기 위해 훈련하고 있습니다.',
			'한국에서 소프트웨어 엔지니어로 일할 기회를 찾고 있으며, 프리랜서와 연구 프로젝트 제안도 환영합니다.',
		],
		experience: [
			{ kind: 'education', title: '공학사 (컴퓨터공학)', org: '세종대학교', place: '서울', start: '2022-09', end: '2026-08', impact: '외국인 성적우수 장학금(Sejong International Academic Excellence) 8학기 연속 수혜' },
			{ kind: 'work', title: '소프트웨어 엔지니어 & UX 디자이너 (계약직)', org: 'Sprockler', place: '네덜란드 헤이그', start: '2025-02', end: '2026-02', impact: '운영 중인 Laravel 앱에 Stripe 결제 연동, 네트워크 장애 시에도 계약 데이터가 유실되지 않도록 안전장치 구축' },
			{ kind: 'work', title: 'Strategy & Transactions 인턴 (가치평가·모델링·경제)', org: 'EY-Parthenon', place: '인도네시아 자카르타', start: '2025-07', end: '2025-08', impact: '애널리스트·인턴 대상으로 WACC·NWC 등 데이터 모델링 방식을 표준화하는 사내 세션 진행' },
			{ kind: 'education', title: '교환학생 (European Project Semester)', org: '헤이그 응용과학대학교', place: '네덜란드 헤이그', start: '2025-02', end: '2025-07', impact: '팀 프로젝트로 Sprockler 플랫폼 리디자인, 결과물로 채용 제안을 받음' },
			{ kind: 'work', title: '기업개발 인턴', org: 'PINTAR', place: '인도네시아 자카르타', start: '2024-07', end: '2024-08', impact: 'Python 스크래퍼와 데이터베이스를 구축해 채용 공고 2만여 건 분석' },
			{ kind: 'work', title: '학생 인턴', org: 'PT Murni Solusindo Nusantara', place: '인도네시아 자카르타', start: '2022-05', end: '2022-07', impact: '기업용 IT·고객경험(CX) 솔루션에 대한 고객 제안 자료 작성' },
		],
		skills: [
			{ group: '프로그래밍 언어', items: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'SQL', 'C'] },
			{ group: '프론트엔드', items: ['React', 'Vue', 'Next.js', 'Tailwind CSS', 'SCSS', 'Figma'] },
			{ group: '모바일', items: ['React Native', 'Expo', 'Expo Router', 'EAS Build'] },
			{ group: '백엔드', items: ['Laravel', 'FastAPI', 'REST', 'WebSockets', 'PostgreSQL', 'Supabase', 'Stripe API'] },
			{ group: 'AI·데이터', items: ['PyTorch', 'Hugging Face Transformers', 'YOLOv8', 'scikit-learn', 'Pandas'] },
			{ group: '인프라·도구', items: ['Docker', 'Linux', 'NGINX', 'Redis', 'Git', 'Cursor', 'Antigravity'] },
		],
		languages: '영어 (유창, IELTS 8.0) · 인도네시아어 (모국어) · 한국어 (일상 회화) · 중국어 (기초)',
	},
};

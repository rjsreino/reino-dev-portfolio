// Motion layer for the animations branch: GSAP (ScrollTrigger, SplitText) + Lenis.
// Progressive enhancement: the page is complete without this file. A head script adds
// `html.motion` only when the visitor allows motion; this module adds `motion-ready`
// once it runs (the head script removes `motion` after 3 s if it never does).
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

if (root.classList.contains('motion') && !reduce.matches) {
	gsap.registerPlugin(ScrollTrigger, SplitText);
	root.classList.add('motion-ready');
	const ease = 'expo.out';

	// --- Smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync ---
	// anchors: true, not an offset: scroll-padding-top (global.css) already clears the sticky header.
	const lenis = new Lenis({ anchors: true, lerp: 0.1 });
	lenis.on('scroll', ScrollTrigger.update);
	gsap.ticker.add((t) => lenis.raf(t * 1000));
	gsap.ticker.lagSmoothing(0);

	// Layout changes (project filter) need fresh trigger positions.
	document.addEventListener('layoutchange', () => ScrollTrigger.refresh());
	// The phone menu locks the page while open.
	document.addEventListener('menu:toggle', (e) => ((e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start()));
	// So does the photo viewer (Lightbox.astro).
	document.addEventListener('scroll:lock', (e) => ((e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start()));

	const fontsReady = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);

	// Ambience (glows, outlined words, skill tags, timeline rules, particles) is set up in its own
	// idle task after load, so it never lengthens the startup work. All of it sits below the fold
	// except the particles, which are decoration.
	const ambience = () => {
		// --- Rows (Experience, Archive): each is uncovered by a bar that wipes off to the right ---
		const rows = gsap.utils.toArray<HTMLElement>('.timeline li, .archive li');
		gsap.set(rows, { '--bar': 1 });
		ScrollTrigger.batch(rows, {
			start: 'top 92%',
			once: true,
			onEnter: (batch) =>
				gsap.to(batch, {
					'--bar': 0,
					duration: 0.75,
					ease: 'power3.inOut',
					stagger: 0.08,
					overwrite: 'auto', // 'auto', not true: the timeline rule's --draw tween runs on the same rows
					// Hand --bar back to the stylesheet, which uses it for the hover fill.
					onComplete: () => { for (const r of batch as HTMLElement[]) r.style.removeProperty('--bar'); },
				}),
		});

		// --- Small labels (dates, meta labels) type themselves out, a block running just ahead ---
		const labels = document.querySelectorAll<HTMLElement>('.timeline .when, .feature .meta dt, .archive .a-year, .card > p.muted.small:first-of-type');
		for (const el of labels) {
			// Screen readers get a plain copy; only an aria-hidden visual copy is split into letters.
			const sr = document.createElement('span');
			sr.className = 'visually-hidden';
			sr.textContent = el.textContent;
			const vis = document.createElement('span');
			vis.setAttribute('aria-hidden', 'true');
			vis.append(...el.childNodes);
			el.append(sr, vis);
			const { chars } = SplitText.create(vis, { type: 'words,chars', aria: 'none' });
			gsap.set(chars, { autoAlpha: 0 });
			const step = Math.min(0.035, 0.6 / chars.length);
			const tl = gsap.timeline({ delay: 0.35, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
			chars.forEach((c, i) => {
				tl.call(() => {
					gsap.set(c, { autoAlpha: 1 });
					c.classList.add('type-head');
					chars[i - 1]?.classList.remove('type-head');
				}, [], i * step);
			});
			tl.call(() => chars[chars.length - 1]?.classList.remove('type-head'), [], chars.length * step + 0.08);
		}

		// --- Skill tags pop in, staggered per group ---
		for (const group of document.querySelectorAll<HTMLElement>('.groups > div')) {
			const tags = group.querySelectorAll('li');
			if (!tags.length) continue;
			gsap.from(tags, {
				scale: 0.6,
				autoAlpha: 0,
				duration: 0.6,
				stagger: 0.035,
				ease: 'back.out(2)',
				scrollTrigger: { trigger: group, start: 'top 88%', once: true },
			});
		}

		// --- Timeline rules draw in from the left ---
		for (const li of document.querySelectorAll<HTMLElement>('.timeline li')) {
			gsap.fromTo(li, { '--draw': 0 }, { '--draw': 1, duration: 1.4, ease, scrollTrigger: { trigger: li, start: 'top 92%', once: true } });
		}

		// --- Ambience: backdrop glows travel across the page as you scroll, and breathe ---
		const glowA = document.querySelector('[data-glow="a"]');
		const glowB = document.querySelector('[data-glow="b"]');
		const page = { start: 0, end: 'max', scrub: 1.5 };
		if (glowA) {
			gsap.to(glowA, { xPercent: -70, yPercent: 60, ease: 'none', scrollTrigger: page });
			gsap.to(glowA, { scale: 1.15, duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1 });
		}
		if (glowB) {
			gsap.to(glowB, { xPercent: 60, yPercent: -45, ease: 'none', scrollTrigger: page });
			gsap.to(glowB, { scale: 0.85, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
		}

		// --- Route map drifts up slowly over the whole page ---
		const map = document.querySelector('[data-route-map]');
		if (map) gsap.to(map, { yPercent: -9, ease: 'none', scrollTrigger: page });

		// --- Outlined section words drift against the scroll ---
		for (const el of document.querySelectorAll<HTMLElement>('.ghost-word')) {
			gsap.fromTo(
				el,
				{ yPercent: 12 },
				{ yPercent: -12, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
			);
		}

		ScrollTrigger.refresh();
	};
	const idle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 600));
	const afterLoad = () => idle(() => fontsReady.then(ambience));
	if (document.readyState === 'complete') afterLoad();
	else addEventListener('load', afterLoad, { once: true });

	fontsReady.then(() => {
		// --- Hero intro: name rises letter by letter from behind a mask, the rest follows ---
		for (const hero of document.querySelectorAll<HTMLElement>('[data-hero]')) {
			const title = hero.querySelector<HTMLElement>('h1');
			const rest = [...hero.children].filter((el) => el !== title);
			const tl = gsap.timeline({ defaults: { ease } });
			gsap.set(hero.children, { autoAlpha: 1 });
			if (title) {
				SplitText.create(title, {
					type: 'chars,lines',
					mask: 'lines',
					autoSplit: true,
					onSplit: (self) => tl.from(self.chars, { yPercent: 115, duration: 1.1, stagger: 0.035 }, 0),
				});
			}
			if (rest.length) tl.from(rest, { y: 28, autoAlpha: 0, duration: 1, stagger: 0.09 }, 0.35);
		}

		// --- Headings: block wipe. A block grows across each line from the left, the text appears
		// under it, then the block pulls away to the right, line after line (dark on light, lime on dark).
		// Headings only: SplitText names the element with aria-label and hides the lines, which is fine on
		// a heading but would hide links (and is not allowed) on a plain <p>.
		const headings = document.querySelectorAll<HTMLElement>('main h2, .feature h3, .sub, .prose h3');
		for (const el of headings) {
			SplitText.create(el, {
				type: 'lines',
				linesClass: 'wipe-line',
				autoSplit: true,
				onSplit: (self) => {
					const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
					self.lines.forEach((line, i) => {
						const text = document.createElement('span');
						text.className = 'wipe-text';
						text.append(...line.childNodes);
						const block = document.createElement('span');
						block.className = 'wipe-block';
						block.setAttribute('aria-hidden', 'true');
						line.append(text, block);
						gsap.set(text, { autoAlpha: 0 });
						const t = i * 0.1;
						// Hidden while idle: a zero-width composited layer can still paint as a 1px line.
						tl.set(block, { visibility: 'visible' }, t)
							.fromTo(block, { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 0.42, ease: 'power3.in', force3D: false }, t)
							.set(text, { autoAlpha: 1 }, t + 0.42)
							.to(block, { scaleX: 0, transformOrigin: 'right center', duration: 0.5, ease: 'power3.out', force3D: false }, t + 0.42)
							.set(block, { visibility: 'hidden' });
					});
					return tl;
				},
			});
		}

		// --- Body content: fade and rise in batches as it scrolls into view ---
		const fadeTargets = [
			'.feature .summary', '.feature .context', '.feature .meta', '.feature .tags', '.feature .links', '.feature .outcome',
			'.card', '.filter', '.groups dt', '.groups dd p', '#about .text p',
			'#contact .lead', '#contact .mail', '#contact .links', '.prose > :not(h2):not(h3)', '.facts', '.shots figure', '.diagram', '.others li',
			'.shot figcaption', '.reel', '.photos .empty', '.photos .more', '#about .aside',
		].join(',');
		const fades = gsap.utils.toArray<HTMLElement>(fadeTargets);
		gsap.set(fades, { autoAlpha: 0, y: 32 });
		ScrollTrigger.batch(fades, {
			start: 'top 90%',
			once: true,
			onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, ease, overwrite: true }),
		});

		// --- Photography: clip wipe. A bar covers each photo (CSS, html.motion only) and pulls off
		// to the right as it scrolls in, while the photo settles from 1.12x to 1x. Then .is-in hands
		// the photo back to CSS (hover zoom).
		const shots = gsap.utils.toArray<HTMLElement>('.shot .media');
		ScrollTrigger.batch(shots, {
			start: 'top 92%',
			once: true,
			onEnter: (batch) => {
				const imgs = batch.map((el) => el.querySelector('img'));
				gsap.fromTo(batch, { '--bar': 1 }, { '--bar': 0, duration: 0.9, ease: 'power3.inOut', stagger: 0.1 });
				gsap.fromTo(imgs, { scale: 1.12 }, {
					scale: 1,
					duration: 1.5,
					ease,
					stagger: 0.1,
					onComplete: () => {
						for (const el of batch) el.classList.add('is-in');
						gsap.set([...batch, ...imgs], { clearProps: 'all' });
					},
				});
			},
		});

		// --- Dark band: its curved edges flatten as it scrolls up to fill the screen ---
		for (const band of document.querySelectorAll<HTMLElement>('[data-band]')) {
			gsap.fromTo(band, { '--curve': '16vw' }, { '--curve': '2vw', ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'top 20%', scrub: true } });
		}

		// --- Hand-drawn strokes: the swoosh under the name draws after the intro, each loop around an
		// outcome number after its count-up. (pathLength=1, so the dash offset runs 1 to 0.)
		for (const path of document.querySelectorAll<SVGPathElement>('.swoosh path')) {
			gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', delay: 1.1 });
		}
		for (const path of document.querySelectorAll<SVGPathElement>('.loop path')) {
			gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut', delay: 0.9, scrollTrigger: { trigger: path.closest('.outcome'), start: 'top 90%', once: true } });
		}

		// --- Outcome numbers count up (each number in "40–50", "100+" counts separately) ---
		for (const el of document.querySelectorAll<HTMLElement>('.outcome .num')) {
			const text = el.textContent ?? '';
			const parts = text.split(/(\d+)/);
			const nums = parts.map((p) => (/^\d+$/.test(p) ? Number(p) : null));
			const state = { p: 0 };
			gsap.to(state, {
				p: 1,
				duration: 1.6,
				ease: 'power3.out',
				scrollTrigger: { trigger: el, start: 'top 90%', once: true },
				onUpdate: () => {
					el.textContent = parts.map((p, i) => (nums[i] === null ? p : String(Math.round((nums[i] as number) * state.p)))).join('');
				},
			});
		}

		// --- Parallax and scale ---
		const mm = gsap.matchMedia();
		mm.add('(min-width: 0px)', () => {
			// Hero shrinks and drifts up as you scroll away from it.
			for (const hero of document.querySelectorAll<HTMLElement>('[data-hero]')) {
				const title = hero.querySelector('h1');
				const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
				if (title) gsap.to(title, { yPercent: -18, scale: 0.9, transformOrigin: 'left top', ease: 'none', scrollTrigger: st });
				gsap.to([...hero.children].filter((c) => c !== title), { y: -60, ease: 'none', scrollTrigger: st });
			}
		});

		mm.add('(min-width: 56rem) and (min-height: 640px)', () => {
			// Featured cards stack (CSS sticky); each card sinks back as the next slides over it.
			const cards = gsap.utils.toArray<HTMLElement>('.featured .feature');
			cards.forEach((card, i) => {
				const next = cards[i + 1];
				if (!next) return;
				// Opaque card + page-colored overlay (--dim), so cards underneath never show through.
				gsap.to(card.querySelector('article'), {
					scale: 0.94,
					'--dim': 0.65,
					ease: 'none',
					scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true },
				});
			});
			// Outcome blocks and number badges drift against the scroll.
			for (const el of document.querySelectorAll<HTMLElement>('.feature .outcome, .feature .index')) {
				gsap.fromTo(el, { y: 40 }, { y: -40, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
			}
		});

		mm.add('(max-width: 55.99rem), (max-height: 639.98px)', () => {
			// Phones: cards are taller than the screen, so CSS sticks each one by its bottom edge,
			// which needs its height (--h). Measured on resize only, never per frame.
			const cards = gsap.utils.toArray<HTMLElement>('.featured .feature');
			const ro = new ResizeObserver((entries) => {
				for (const e of entries) (e.target as HTMLElement).style.setProperty('--h', `${(e.target as HTMLElement).offsetHeight}px`);
			});
			for (const card of cards) ro.observe(card);
			cards.forEach((card, i) => {
				const next = cards[i + 1];
				if (!next) return;
				gsap.to(card.querySelector('article'), {
					scale: 0.95,
					'--dim': 0.6,
					ease: 'none',
					scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true },
				});
			});
			return () => {
				ro.disconnect();
				for (const card of cards) card.style.removeProperty('--h');
			};
		});

		// --- Marquee bands: loop forever; scrolling speeds them up and sets their direction ---
		for (const band of document.querySelectorAll<HTMLElement>('[data-marquee]')) {
			const track = band.querySelector<HTMLElement>('.marquee-track');
			if (!track) continue;
			const dir = band.dataset.marquee === 'reverse' ? -1 : 1;
			const loop = gsap.fromTo(track, { xPercent: dir === 1 ? 0 : -50 }, { xPercent: dir === 1 ? -50 : 0, duration: 32, ease: 'none', repeat: -1 });
			// Start deep in the repeat timeline so playing backwards (scrolling up) never hits the start and stops.
			loop.totalTime(loop.duration() * 1000);
			ScrollTrigger.create({
				trigger: band,
				start: 'top bottom',
				end: 'bottom top',
				onUpdate: (self) => {
					const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 5);
					gsap.to(loop, { timeScale: boost * self.direction, duration: 0.2, overwrite: true });
					gsap.to(loop, { timeScale: self.direction, duration: 1.2, delay: 0.2, ease: 'power2.out' });
				},
			});
		}

		ScrollTrigger.refresh();
	});

	// --- Pointer flourishes: desktop with a mouse only ---
	if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
		// Follower ring; the native cursor stays visible.
		const ring = document.createElement('div');
		ring.className = 'cursor-ring';
		ring.setAttribute('aria-hidden', 'true');
		document.body.append(ring);
		gsap.set(ring, { xPercent: -50, yPercent: -50 });
		const toX = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3' });
		const toY = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3' });
		addEventListener('pointermove', (e) => {
			ring.classList.add('is-visible');
			toX(e.clientX);
			toY(e.clientY);
		});
		document.addEventListener('pointerleave', () => ring.classList.remove('is-visible'));
		const interactive = 'a, button, [role="button"]';
		document.addEventListener('pointerover', (e) => ring.classList.toggle('is-active', !!(e.target as Element).closest(interactive)));

		// Text roll: on hover each letter slides up and an identical copy (a text-shadow one line
		// below) rolls in, letter by letter. Screen readers get the plain label; the letters are aria-hidden.
		for (const el of document.querySelectorAll<HTMLElement>('.site-header nav a, .btn, .filter button')) {
			for (const node of [...el.childNodes]) {
				const raw = node.nodeType === Node.TEXT_NODE ? node.textContent ?? '' : '';
				const label = raw.trim();
				if (!label) continue;
				const wrap = document.createElement('span');
				wrap.className = 'roll';
				const sr = document.createElement('span');
				sr.className = 'visually-hidden';
				sr.textContent = label;
				const chars = document.createElement('span');
				chars.className = 'roll-chars';
				chars.setAttribute('aria-hidden', 'true');
				[...label].forEach((ch, i) => {
					const c = document.createElement('span');
					c.textContent = ch;
					c.style.setProperty('--ci', String(i));
					chars.append(c);
				});
				wrap.append(sr, chars);
				const lead = raw.slice(0, raw.indexOf(label[0]));
				const trail = raw.slice(raw.lastIndexOf(label[label.length - 1]) + 1);
				node.replaceWith(...[lead, wrap, trail].filter((x) => x !== ''));
			}
		}

		// Spotlight: a soft lime glow follows the pointer across project cards.
		for (const el of document.querySelectorAll<HTMLElement>('.feature article, .card')) {
			el.addEventListener('pointermove', (e) => {
				const r = el.getBoundingClientRect();
				el.style.setProperty('--mx', `${e.clientX - r.left}px`);
				el.style.setProperty('--my', `${e.clientY - r.top}px`);
			});
			el.addEventListener('pointerleave', () => { el.style.removeProperty('--mx'); el.style.removeProperty('--my'); });
		}

		// Magnetic buttons: pulled toward the pointer, spring back on leave.
		for (const el of document.querySelectorAll<HTMLElement>('.btn, .filter button, .site-header .theme, .site-header .lang')) {
			const mx = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' });
			const my = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' });
			el.addEventListener('pointermove', (e) => {
				const r = el.getBoundingClientRect();
				mx((e.clientX - (r.left + r.width / 2)) * 0.35);
				my((e.clientY - (r.top + r.height / 2)) * 0.35);
			});
			el.addEventListener('pointerleave', () => {
				gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
			});
		}
	}
}

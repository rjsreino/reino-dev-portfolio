// Hero particle field (animations branch): speed streaks drifting left, like the marquee.
// Scrolling stretches them; a mouse pushes them aside. Canvas 2D, no WebGL.
// Denser and brighter on the right, fainter over the text on the left.
// Runs only while the hero is on screen and the tab is visible.
import gsap from 'gsap';

interface P { x: number; y: number; z: number; off: number }

export function startField(canvas: HTMLCanvasElement) {
	const ctx = canvas.getContext('2d');
	if (!ctx) return;
	const root = document.documentElement;
	const dpr = Math.min(devicePixelRatio || 1, 1.5);
	let w = 0, h = 0, parts: P[] = [];
	let color = '198 244 50';
	let visible = true;
	let lastY = scrollY, vel = 0;
	const mouse = { x: -1e4, y: -1e4 };
	const LEVELS = 4;
	const buckets: P[][] = Array.from({ length: 3 * LEVELS }, () => []);

	const readColor = () => { color = getComputedStyle(root).getPropertyValue('--particle').trim() || color; };
	readColor();
	new MutationObserver(readColor).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
	matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColor);

	// Most particles spawn on the right, where the hero has no text.
	const spawnX = () => w * (1 - Math.random() ** 1.6 * 0.95);
	const make = (x = spawnX()): P => ({ x, y: Math.random() * h, z: 0.25 + Math.random() * 0.75, off: 0 });

	const resize = () => {
		w = canvas.clientWidth;
		h = canvas.clientHeight;
		canvas.width = Math.round(w * dpr);
		canvas.height = Math.round(h * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		const n = Math.round(Math.min(150, Math.max(40, (w * h) / 9000)));
		parts = Array.from({ length: n }, () => make());
	};
	new ResizeObserver(resize).observe(canvas);
	resize();

	new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

	if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
		const band = canvas.parentElement ?? canvas;
		band.addEventListener('pointermove', (e) => {
			const r = canvas.getBoundingClientRect();
			mouse.x = e.clientX - r.left;
			mouse.y = e.clientY - r.top;
		});
		band.addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; });
	}

	gsap.ticker.add((_t, dtMs) => {
		if (!visible || document.hidden || !w) return;
		const dt = Math.min(dtMs, 50) / 16.67;
		const dy = scrollY - lastY;
		lastY = scrollY;
		vel += (dy - vel) * 0.15; // smoothed scroll speed, px per frame
		const stretch = Math.min(Math.abs(vel) * 2.2, 90);

		ctx.clearRect(0, 0, w, h);
		ctx.lineCap = 'round';
		// Streaks are bucketed by opacity and width, so a frame is ~12 stroke calls, not one per particle.
		for (const b of buckets) b.length = 0;
		for (const p of parts) {
			p.x -= (0.35 + p.z * 0.9 + stretch * 0.04 * p.z) * dt;
			p.y -= dy * p.z * 0.15; // slight parallax against the scroll
			if (p.y < -10) p.y += h + 20;
			else if (p.y > h + 10) p.y -= h + 20;
			if (p.x < -120) Object.assign(p, make(w + Math.random() * 60));

			// Pushed away from the mouse, easing back afterwards.
			const mdx = p.x - mouse.x, mdy = p.y + p.off - mouse.y;
			const d2 = mdx * mdx + mdy * mdy;
			if (d2 < 140 * 140) p.off += (mdy >= 0 ? 1 : -1) * (1 - Math.sqrt(d2) / 140) * 3 * dt;
			p.off *= 0.94;

			// Fade toward the left so the text stays clean.
			const fade = Math.min(1, Math.max(0, (p.x / w - 0.3) / 0.45));
			const a = (0.12 + p.z * 0.5) * fade;
			if (a < 0.02) continue;
			const ai = Math.min(LEVELS - 1, Math.floor((a / 0.62) * LEVELS));
			const wi = p.z < 0.5 ? 0 : p.z < 0.8 ? 1 : 2;
			buckets[wi * LEVELS + ai].push(p);
		}
		for (let i = 0; i < buckets.length; i++) {
			const list = buckets[i];
			if (!list.length) continue;
			const wi = Math.floor(i / LEVELS), ai = i % LEVELS;
			ctx.strokeStyle = `rgb(${color} / ${(((ai + 0.5) / LEVELS) * 0.62).toFixed(3)})`;
			ctx.lineWidth = 0.8 + wi * 0.6;
			ctx.beginPath();
			for (const p of list) {
				const y = p.y + p.off;
				ctx.moveTo(p.x, y);
				ctx.lineTo(p.x + 6 + p.z * 22 + stretch * p.z, y);
			}
			ctx.stroke();
		}
	});
}

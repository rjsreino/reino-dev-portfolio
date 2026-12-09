# Route-lane backdrop and hero route, built from privacy-trimmed route shapes.
#
#   1. python -I tools/routes/gpx2route.py <activity.gpx> tools/routes/shapes/<name>.json 1.0
#      (drops the first and last km, keeps only a normalized shape; never commit the .gpx)
#   2. python -I tools/routes/build.py
#
# Writes public/routes/lanes.svg (lane lines), public/routes/marks-{en,ko}.svg (5 km bars, numbers,
# route labels; separate so they can be drawn a little stronger) and src/data/routes.json (the
# glint paths and the hero route). The SVGs are CSS masks, so their color comes from the theme.
import json, math, os
from shapely.geometry import LineString, Point, box
from shapely import affinity

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHAPES = os.path.join(ROOT, "tools", "routes", "shapes")
W, H = 1600, 1000
frame = box(-30, -30, W + 30, H + 30)
safe = box(140, 150, W - 140, H - 90)  # where labels stay on screen behind the fixed backdrop
LANES = (8, 18, 28, 38)
LABELS = {
    "en": {"marathon": "JTBC SEOUL MARATHON · 42.195 KM", "hanriver": "HAN RIVER LONG RUN · 32.1 KM"},
    "ko": {"marathon": "JTBC 서울마라톤 · 42.195 KM", "hanriver": "한강 장거리 런 · 32.1 KM"},
}
FONTS = {"en": "Arial,Helvetica,sans-serif", "ko": "'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif"}
# (route, scale, rotation, centre x, centre y); the first two bands carry labels, markers and the glint
BANDS = [("marathon", 1.5, 8, 900, 420), ("hanriver", 1.9, -14, 600, 790), ("hanriver", 1.15, 168, 1300, 140),
         ("marathon", 0.8, 200, 250, 230), ("hanriver", 1.0, 40, 1350, 880)]

def chaikin(c, n=3):
    for _ in range(n):
        out = [c[0]]
        for (x0, y0), (x1, y1) in zip(c[:-1], c[1:]):
            out += [(0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1), (0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1)]
        out.append(c[-1]); c = out
    return c

R = {n: json.load(open(os.path.join(SHAPES, f"{n}.json"))) for n in ("marathon", "hanriver")}
route = lambda n: LineString(chaikin(LineString(R[n]["path"]).simplify(4).coords[:]))
fmt = lambda cs: "M" + " ".join(f"{x:.0f} {y:.0f}" for x, y in cs)

def placer(n, sc, ang, cx, cy):
    c = route(n).centroid
    def f(g):
        g = affinity.translate(g, -c.x, -c.y); g = affinity.scale(g, sc, sc, origin=(0, 0))
        return affinity.translate(affinity.rotate(g, ang, origin=(0, 0)), cx, cy)
    return f

lanes, ticks, numbers, glint = [], [], [], []
label_paths = []  # (route, d) per labelled band
for n, sc, ang, cx, cy in BANDS:
    f = placer(n, sc, ang, cx, cy)
    line = f(route(n))
    for d in LANES:
        b = line.buffer(d, quad_segs=8).boundary.intersection(frame)
        for g in (b.geoms if hasattr(b, "geoms") else [b]):
            if g.length > 10: lanes.append(fmt(g.simplify(1.0).coords))
    if sc < 1.1: continue  # small, tangled bands: lanes only
    glint.append(fmt(line.simplify(2).coords))
    for k, x, y in R[n]["marks"]:
        if k % 5: continue
        s = line.project(f(Point(x, y)))
        a, b2 = line.interpolate(max(0, s - 4)), line.interpolate(min(line.length, s + 4))
        dx, dy = b2.x - a.x, b2.y - a.y; L = math.hypot(dx, dy) or 1; nx, ny = -dy / L, dx / L
        q = line.interpolate(s)
        if not frame.contains(q): continue
        e = LANES[-1] + 4
        bar = LineString([(q.x - nx * (e + 14), q.y - ny * (e + 14)), (q.x + nx * (e + 14), q.y + ny * (e + 14))])
        if line.intersection(bar).geom_type != "Point": continue  # would cut through a loop
        ticks.append(f"M{q.x - nx * e:.0f} {q.y - ny * e:.0f} L{q.x + nx * e:.0f} {q.y + ny * e:.0f}")
        numbers.append(f'<text x="{q.x + nx * (e + 10):.0f}" y="{q.y + ny * (e + 10) + 4:.0f}" text-anchor="middle">{k}</text>')
    # label on the longest gently curving stretch inside the safe area, reading left to right
    lp, step, need, best, run = line.simplify(3), 6, 330, None, 0
    for i in range(int(lp.length // step)):
        a, b2, c3 = lp.interpolate(i * step), lp.interpolate(i * step + 30), lp.interpolate(i * step + 60)
        turn = abs(math.atan2(c3.y - b2.y, c3.x - b2.x) - math.atan2(b2.y - a.y, b2.x - a.x))
        run = run + step if safe.contains(a) and min(turn, 2 * math.pi - turn) < 0.35 else 0
        if run >= need and (best is None or run > best[1]): best = (i * step - run + step, run)
    if best:
        seg = [lp.interpolate(best[0] + t) for t in range(0, need + 1, 6)]
        if seg[-1].x < seg[0].x: seg = seg[::-1]
        label_paths.append((n, fmt([(p.x, p.y) for p in seg])))

head = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">'
os.makedirs(os.path.join(ROOT, "public", "routes"), exist_ok=True)
open(os.path.join(ROOT, "public", "routes", "lanes.svg"), "w", encoding="utf-8").write(
    head + f'<path d="{"".join(lanes)}" fill="none" stroke="#000" stroke-width="1.3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>')
for lang in ("en", "ko"):
    defs = "".join(f'<path id="l{i}" d="{d}"/>' for i, (_, d) in enumerate(label_paths))
    labels = "".join(f'<text class="l"><textPath href="#l{i}">{LABELS[lang][n]}</textPath></text>' for i, (n, _) in enumerate(label_paths))
    style = f"text{{font:700 13px Arial,Helvetica,sans-serif;letter-spacing:.08em;fill:#000}}.l{{font-family:{FONTS[lang]};font-size:11px;letter-spacing:.22em;dominant-baseline:central}}"
    open(os.path.join(ROOT, "public", "routes", f"marks-{lang}.svg"), "w", encoding="utf-8").write(
        head + f'<defs>{defs}<style>{style}</style></defs>'
        f'<path d="{"".join(ticks)}" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'
        f'{"".join(numbers)}{labels}</svg>')

# Hero: the marathon alone, as an open band of four lane lines around a centerline to draw
h = route("marathon"); hl = []
for k in (-13.5, -4.5, 4.5, 13.5):
    g = h.offset_curve(k, join_style="round", quad_segs=6)
    for s in (g.geoms if hasattr(g, "geoms") else [g]):
        if s.length > 30: hl.append(fmt(s.simplify(0.8).coords))
x0, y0, x1, y1 = h.bounds
data = {"glint": glint, "hero": {"viewBox": f"{x0 - 40:.0f} {y0 - 40:.0f} {x1 - x0 + 80:.0f} {y1 - y0 + 80:.0f}",
        "center": fmt(h.simplify(1.5).coords), "lanes": "".join(hl)}}
json.dump(data, open(os.path.join(ROOT, "src", "data", "routes.json"), "w"), separators=(",", ":"))
print("bands", len(BANDS), "labels", len(label_paths), "ticks", len(ticks))

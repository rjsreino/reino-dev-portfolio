# GPX -> privacy-trimmed, normalized route shape (no coordinates, times or heart rate leave this script).
# Usage: python -I gpx2route.py in.gpx out.json [trim_km]
import sys, json, math, xml.etree.ElementTree as ET
from skimage.measure import approximate_polygon
import numpy as np
src, out = sys.argv[1], sys.argv[2]
trim = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
ns = {'g': 'http://www.topografix.com/GPX/1/1'}
pts = [(float(p.get('lat')), float(p.get('lon'))) for p in ET.parse(src).getroot().iterfind('.//g:trkpt', ns)]
lat0 = sum(p[0] for p in pts) / len(pts)
R = 6371000.0
xy = np.array([((lon - pts[0][1]) * math.cos(math.radians(lat0)) * math.pi / 180 * R, -(lat - pts[0][0]) * math.pi / 180 * R) for lat, lon in pts])
seg = np.hypot(*np.diff(xy, axis=0).T); cum = np.concatenate([[0], np.cumsum(seg)])
total = cum[-1]
keep = (cum >= trim * 1000) & (cum <= total - trim * 1000)   # privacy zone: drop first/last km
xy, cum = xy[keep], cum[keep] - cum[keep][0]
# km markers on the kept part (measured from the real start, so labels stay honest)
marks = []
for k in range(math.ceil(trim), int((total / 1000) - trim) + 1):
    d = k * 1000 - trim * 1000
    if 0 < d < cum[-1]:
        i = int(np.searchsorted(cum, d)); marks.append((k, xy[i]))
simp = approximate_polygon(xy, tolerance=6.0)           # metres
lo, hi = simp.min(0), simp.max(0); span = (hi - lo).max()
norm = lambda p: ((p - lo) / span * 1000).round(1)       # fit longest side to 1000
data = {
  'total_km': round(total / 1000, 2), 'kept_km': round(cum[-1] / 1000, 2), 'points_in': len(pts), 'points_out': len(simp),
  'w': round(float((hi - lo)[0] / span * 1000), 1), 'h': round(float((hi - lo)[1] / span * 1000), 1),
  'path': [list(map(float, norm(p))) for p in simp],
  'marks': [[k] + list(map(float, norm(p))) for k, p in marks],
}
json.dump(data, open(out, 'w'))
print({k: v for k, v in data.items() if k not in ('path', 'marks')}, 'marks:', len(marks))

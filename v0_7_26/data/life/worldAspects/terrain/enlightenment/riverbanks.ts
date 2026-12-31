import sections from '../../../../../assets/worldShaping/terrain/islands/bank-sections.json';

interface BankField {
  width: number;
  height: number;
  rect: number[];
  bankLine: Uint8Array;
}
interface Station {
  x: number;
  y: number;
  s: number;
}
interface BankPoint {
  x: number;
  y: number;
  nx: number;
  ny: number;
}
const clamp = (x: number) => Math.min(1, Math.max(0, x));

const ease = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

// March the same subpixel shore used by the water material. Following its
// outside ring also follows the real banks of a connected lake and its outlet.
export function contours(field: BankField, threshold = (255 * 0.1) / 0.24, minLength = 1) {
  const { width: w, height: h, bankLine: shore, rect } = field;
  const neighbours = new Map(),
    points = new Map();
  function edge(a: number, b: number) {
    const key = Math.min(a, b) * 2 + (Math.abs(a - b) > 1 ? 1 : 0);
    if (!points.has(key)) {
      const t = (threshold - shore[a]) / (shore[b] - shore[a]);
      const x = (a % w) + ((b % w) - (a % w)) * t,
        y = Math.floor(a / w) + (Math.floor(b / w) - Math.floor(a / w)) * t;
      points.set(key, {
        x: rect[0] + ((x + 0.5) * rect[2]) / w,
        y: rect[1] + ((y + 0.5) * rect[3]) / h,
      });
      neighbours.set(key, []);
    }
    return key;
  }
  for (let y = 1; y < h - 2; y++)
    for (let x = 1; x < w - 2; x++) {
      const a = y * w + x,
        b = a + 1,
        c = b + w,
        d = a + w;
      const u = shore[a] > threshold,
        v = shore[b] > threshold,
        z = shore[c] > threshold,
        k = shore[d] > threshold;
      if (u === v && u === z && u === k) continue;
      const hits: number[] = [];
      if (u !== v) hits.push(edge(a, b));
      if (v !== z) hits.push(edge(b, c));
      if (z !== k) hits.push(edge(c, d));
      if (k !== u) hits.push(edge(d, a));
      for (let j = 0; j < hits.length - 1; j += 2) {
        neighbours.get(hits[j]).push(hits[j + 1]);
        neighbours.get(hits[j + 1]).push(hits[j]);
      }
    }
  const rings: Station[][] = [];
  for (const start of points.keys()) {
    if (!neighbours.has(start)) continue;
    let key = start;
    const ring: Station[] = [];
    while (neighbours.has(key)) {
      const p = points.get(key),
        last = ring.at(-1);
      const s = last ? last.s + Math.hypot(p.x - last.x, p.y - last.y) : 0;
      ring.push({ ...p, s });
      const next = neighbours.get(key).find((k) => neighbours.has(k));
      neighbours.delete(key);
      key = next;
    }
    if (ring[ring.length - 1].s > minLength) rings.push(ring);
  }
  return rings;
}

export function registerBanks(
  field: BankField,
  seed: number,
  lipA: { x: number; y: number },
  lipB: { x: number; y: number },
) {
  const brushes: { path: Path2D; fill: string | null; ink: string | null; width: number }[] = [],
    occupied: BankPoint[] = [];
  const { width: w, height: h, rect, bankLine: shore } = field;
  const wet = (x: number, y: number) => {
    const i = Math.floor(((x - rect[0]) / rect[2]) * w),
      j = Math.floor(((y - rect[1]) / rect[3]) * h);
    return i >= 0 && i < w && j >= 0 && j < h && shore[j * w + i] > 106;
  };
  for (const ring of contours(field)) {
    function point(s) {
      let lo = 0,
        hi = ring.length - 1;
      while (hi - lo > 1) {
        const j = (lo + hi) >> 1;
        if (ring[j].s < s) lo = j;
        else hi = j;
      }
      const a = ring[lo],
        b = ring[hi],
        t = clamp((s - a.s) / (b.s - a.s || 1));
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    function frame(s) {
      const p = point(s),
        a = point(s - 0.028),
        b = point(s + 0.028),
        d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      let nx = (a.y - b.y) / d,
        ny = (b.x - a.x) / d;
      if (wet(p.x + nx * 0.022, p.y + ny * 0.022)) {
        nx = -nx;
        ny = -ny;
      }
      return { ...p, nx, ny };
    }
    let count = 0;
    for (let s = 0.05 + seed * 0.58; s < ring[ring.length - 1].s - 0.55;) {
      const section = sections[(Math.floor(seed * 87) + count * 5) % sections.length];
      const end = s + section.length;
      const side = frame(s + section.length * 0.5);
      // Sunward banks expose a band of earth. The opposite banks keep the
      // thin water edge of the shader. Leave bare stretches between cuts.
      const along: BankPoint[] = [];
      for (let u = 0.04; u < section.length; u += 0.16) along.push(frame(s + u));
      const opposing = along.some((p) =>
        occupied.some(
          (q) => p.nx * q.nx + p.ny * q.ny < -0.3 && Math.hypot(p.x - q.x, p.y - q.y) < 0.59,
        ),
      );
      if (end < ring[ring.length - 1].s && side.ny - 0.18 * side.nx < 0.13 && !opposing) {
        occupied.push(...along);
        for (const { fill, ink, width, closed, vertices } of section.ops) {
          const path = new Path2D();
          for (let i = 0; i < vertices.length; i += 2) {
            const u = vertices[i] * 0.001,
              p = frame(s + u);
            const taper = ease(Math.min(u, section.length - u) / 0.24);
            const facing = clamp(-p.ny * 0.84 + p.nx * 0.2 + 0.22);
            // The exposed earth narrows to the wet rock at the two corners of
            // the cataract. A thick cross section here looks cut with a knife.
            const mouthDistance = Math.min(
              Math.hypot(p.x - lipA.x, p.y - lipA.y),
              Math.hypot(p.x - lipB.x, p.y - lipB.y),
            );
            const lip = ease(mouthDistance / 0.41);
            const v = vertices[i + 1] * 0.001 * taper * lip * (0.33 + 0.54 * facing);
            const x = p.x + p.nx * v,
              y = p.y + p.ny * v;
            if (i === 0) path.moveTo(x, y);
            else path.lineTo(x, y);
          }
          if (closed) path.closePath();
          brushes.push({ path, fill, ink, width });
        }
        s = end + 0.43 + seed * 0.65;
      } else s += 0.5;
      count++;
    }
  }
  return (ctx: CanvasRenderingContext2D) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const { path, fill, ink, width } of brushes) {
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill(path);
      }
      if (ink) {
        ctx.lineWidth = width;
        ctx.strokeStyle = ink;
        ctx.stroke(path);
      }
    }
    ctx.restore();
  };
}

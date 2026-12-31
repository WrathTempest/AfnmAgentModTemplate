import type { Point, Site } from '../../../../../screens/worldShaping/terrain/drawing';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { center } from '../../../../../screens/worldShaping/terrain/hex';
import groups from '../../../../../assets/worldShaping/terrain/heartland/grass-clusters.json';
import rims from '../../../../../assets/worldShaping/terrain/heartland/rims.json';
import families from '../../../../../assets/worldShaping/terrain/heartland/facets.json';
import lines from '../../../../../assets/worldShaping/terrain/heartland/strokes.json';

export async function loadSlopes(world: { cells: Pick<Site, 'q' | 'r'>[] }) {
  const strokes = lines.map(({ width, alpha, pts }) => {
    const path = new Path2D();
    const points = pts.map(([x, y]) => [x, y * scenePitch]);
    const [x, y] = points[0];
    path.moveTo(x, y);
    function edge(sign: number, reverse) {
      const chain = points.map<Point>(([x, y], i: number) => {
        const a = points[Math.max(0, i - 1)],
          b = points[Math.min(points.length - 1, i + 1)];
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          length = Math.hypot(dx, dy) || 1;
        const weight = width * (0.18 + 0.82 * Math.sin((Math.PI * i) / (points.length - 1))) * sign;
        return [x - (dy / length) * weight, y + (dx / length) * weight];
      });
      if (reverse) chain.reverse();
      for (let i = 1; i < chain.length; i++) {
        const a = chain[i - 1],
          b = chain[i];
        path.quadraticCurveTo(...a, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      }
      path.lineTo(...chain[chain.length - 1]);
    }
    edge(1, false);
    edge(-1, true);
    path.closePath();
    return {
      path,
      alpha,
      minX: Math.min(...points.map((p) => p[0])),
      maxX: Math.max(...points.map((p) => p[0])),
      minY: Math.min(...points.map((p) => p[1])),
      maxY: Math.max(...points.map((p) => p[1])),
    };
  });
  const faces = families.map(({ ink, polygons }) => {
    const p = new Path2D();
    for (const poly of polygons) {
      const last = poly[poly.length - 1];
      p.moveTo((last[0] + poly[0][0]) * 0.5, (last[1] + poly[0][1]) * 0.5 * scenePitch);
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i],
          b = poly[(i + 1) % poly.length];
        p.quadraticCurveTo(
          a[0],
          a[1] * scenePitch,
          (a[0] + b[0]) * 0.5,
          (a[1] + b[1]) * 0.5 * scenePitch,
        );
      }
      p.closePath();
    }
    return { ink, p };
  });
  const tufts = Array.from({ length: 4 }, () => new Path2D());
  for (const [x, z, lean, len, width, tone] of rims) {
    const y = z * scenePitch,
      h = len * scenePitch,
      p = tufts[tone];
    p.moveTo(x - width, y);
    p.quadraticCurveTo(x + lean * 0.25 - width, y - h * 0.7, x + lean, y - h);
    p.quadraticCurveTo(x + lean * 0.48 + width, y - h * 0.4, x + width, y);
    p.closePath();
  }
  const tones = ['#777b48', '#969950', '#acac5c', '#d8c67c', '#e3d490'];
  const groupsByColour = groups.map(({ x, z, width, strength, leaves }) => {
    const y = z * scenePitch,
      wash = new Path2D(),
      pen = tones.map(() => new Path2D());
    wash.moveTo(x - width * 1.45, y + width * 0.14);
    wash.bezierCurveTo(
      x - width * 0.6,
      y + width * 0.17,
      x - width * 0.45,
      y - width * 0.09,
      x,
      y - width * 0.1,
    );
    wash.quadraticCurveTo(x + width * 0.38, y - width * 0.09, x + width * 1.1, y + width * 0.14);
    wash.quadraticCurveTo(x + width * 0.4, y + width * 0.08, x + width * 0.25, y + width * 0.19);
    wash.quadraticCurveTo(x - width * 0.57, y + width * 0.32, x - width * 1.45, y + width * 0.14);
    for (const [ox, oy, lean, len, w, tone] of leaves) {
      const p = pen[tone],
        bx = x + ox,
        by = y + oy * scenePitch,
        h = len * scenePitch;
      p.moveTo(bx - w, by);
      p.quadraticCurveTo(bx - w * 1.2 + lean * 0.05, by - h * 0.49, bx + lean, by - h);
      p.quadraticCurveTo(bx + lean * 0.29 + w * 0.04, by - h * 0.24, bx + w, by);
      p.closePath();
    }
    return { x, y, wash, pen, strength };
  });
  const cut = new Path2D();
  for (const c of world.cells) {
    const [x, z] = center(c);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const point: Point = [x + Math.cos(a), (z + Math.sin(a)) * scenePitch];
      if (i === 0) cut.moveTo(...point);
      else cut.lineTo(...point);
    }
    cut.closePath();
  }
  return (ctx: CanvasRenderingContext2D) => {
    ctx.save();
    ctx.clip(cut);
    for (const { ink, p } of faces) {
      ctx.globalAlpha = ink === '#d6cb86' ? 0.15 : 0.052;
      ctx.fillStyle = ink;
      ctx.fill(p);
    }

    const m = ctx.getTransform(),
      left = -m.e / m.a,
      right = (ctx.canvas.width - m.e) / m.a,
      top = -m.f / m.d,
      bottom = (ctx.canvas.height - m.f) / m.d;
    ctx.fillStyle = '#59623c';
    for (const s of strokes) {
      if (s.minX > right || s.maxX < left || s.minY > bottom || s.maxY < top) continue;
      ctx.globalAlpha = s.alpha * 0.23;
      ctx.fill(s.path);
    }
    if (m.a > 22) {
      const tones = ['#d1c985', '#bfbf77', '#939755', '#737b49'];
      ctx.globalAlpha = 0.7 * Math.min(1, (m.a - 22) / 24);
      tufts.forEach((p, i) => {
        ctx.fillStyle = tones[i];
        ctx.fill(p);
      });
    }
    for (const { x, y, wash, pen, strength } of groupsByColour) {
      if (x < left - 0.13 || x > right + 0.13 || y < top - 0.08 || y > bottom + 0.08) continue;
      ctx.globalAlpha = 0.12 * strength;
      ctx.fillStyle = '#878747';
      ctx.fill(wash);
      ctx.globalAlpha = 0.85 * strength;
      pen.forEach((p, i) => {
        ctx.fillStyle = tones[i];
        ctx.fill(p);
      });
    }
    ctx.restore();
  };
}

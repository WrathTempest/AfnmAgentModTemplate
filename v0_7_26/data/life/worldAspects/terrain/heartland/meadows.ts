import { scenePitch } from '../../../../../util/worldSceneSite';
import type { Point } from '../../../../../screens/worldShaping/terrain/drawing';
import crests from '../../../../../assets/worldShaping/terrain/heartland/crests.json';

export async function loadMeadows() {
  const paths = new Map();
  let seed = 12891;
  function sample() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (const { spread, pts } of crests) {
    const locus = (t: number) => {
      const u = Math.max(0, Math.min(pts.length - 1.00001, t * (pts.length - 1)));
      const i = Math.floor(u),
        s = u - i;
      const a = pts[Math.max(0, i - 1)],
        b = pts[i],
        c = pts[i + 1],
        d = pts[Math.min(pts.length - 1, i + 2)];
      return b.map(
        (v: number, k) =>
          0.5 *
          (2 * v +
            (-a[k] + c[k]) * s +
            (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * s * s +
            (-a[k] + 3 * v - 3 * c[k] + d[k]) * s * s * s),
      );
    };
    for (let tier = 0; tier < 4; tier++) {
      let start = sample() * 0.09;
      while (start < 0.98) {
        const end = Math.min(0.986, start + 0.08 + sample() * 0.31);
        const dip = (sample() - 0.5) * 0.15,
          wide = 0.055 + sample() * 0.17;
        const top: Point[] = [],
          bottom: Point[] = [];
        const span = end - start,
          n = Math.ceil(span * 180);
        for (let j = 0; j <= n; j++) {
          const f = j / n,
            t = start + span * f,
            [x, y] = locus(t);
          const h = Math.sin(f * Math.PI),
            bend = spread * ((tier - 1.35) * 0.32 + 0.1 * Math.sin(t * 11 + tier)) + dip * h;
          const lip = wide * h * (1 + 0.25 * Math.sin(f * 8.4 + tier));
          const z = (y + bend) * scenePitch;
          top.push([x, z]);
          bottom.push([x, z + lip * scenePitch]);
          if (j > 0 && j < n && tier % 2 === 0 && Math.sin(f * 8 + tier) > 0.1) {
            // Small tongues in the edge join the cut turves to their parent field.
            bottom.push([x + 0.013, z + lip * scenePitch - 0.018 * sample()]);
          }
        }
        // The lit grass grows against one face of the shoulder. Each broken
        // cluster shares a root line, with open ground between neighbouring colonies.
        for (let jf = 1 + Math.floor(sample() * 6); jf < n; jf += 3 + Math.floor(sample() * 9)) {
          const [px, pz] = top[jf],
            phase = sample(),
            wind = sample() * 0.7 - 0.25;
          const ink = tier % 2 === 0 ? 'rgba(230,216,140,.72)' : 'rgba(97,103,63,.52)';
          const p = new Path2D();
          const reach = 0.06 + sample() * 0.095;
          for (let k = 0; k < 3 + phase * 7; k++) {
            const bx = px + (sample() - 0.5) * reach,
              bz = pz + (sample() - 0.5) * 0.021;
            const len = 0.005 + sample() * 0.022;
            const dx = (wind + sample() * 0.8 - 0.24) * len;
            const sw = 0.0012 + sample() * 0.004;
            p.moveTo(bx - sw, bz);
            p.quadraticCurveTo(bx - sw * 0.8, bz - len * 0.53, bx + dx, bz - len);
            p.quadraticCurveTo(bx + sw * 0.45, bz - len * 0.29, bx + sw, bz);
            p.quadraticCurveTo(bx, bz + sw * 0.65, bx - sw, bz);
          }
          if (!paths.has(ink)) paths.set(ink, new Path2D());
          paths.get(ink).addPath(p);
        }
        start = end + 0.02 + sample() * 0.09;
      }
    }
  }
  return (ctx: CanvasRenderingContext2D) => {
    for (const [colour, p] of paths) {
      ctx.fillStyle = colour;
      ctx.fill(p);
    }
  };
}

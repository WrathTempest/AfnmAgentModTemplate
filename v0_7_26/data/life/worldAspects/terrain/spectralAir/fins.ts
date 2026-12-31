import type { PaintCell } from '../../../../../screens/worldShaping/terrain/province';
import type { Relief } from '../../../../../screens/worldShaping/terrain/drawing';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import mineral from '../../../../../assets/worldShaping/terrain/spectralAir/windstone.webp';
import { distance, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';

export async function makeFins(cells: PaintCell[]) {
  const plate = await atlasImage(mineral);
  const remaining = new Set<PaintCell>(cells.filter((c) => c.terrain === 'windstone')),
    props: Relief[] = [],
    choices = new Map();
  for (const seed of remaining) {
    const group = [seed];
    remaining.delete(seed);
    for (const c of group) for (const n of c.near) if (n && remaining.delete(n)) group.push(n);
    const peak = group.reduce((a, b) => (random(a, 72) > random(b, 72) ? a : b));
    const lee = random(peak, 131) < 0.3 ? -1 : 1;
    for (const c of [peak, ...group.filter((c) => c !== peak)]) {
      const high = c === peak,
        pool = high ? [0, 1, 2, 3, 12, 13] : [4, 5, 6, 7, 8, 9, 10, 11];
      function score(v: number) {
        let closest = 8;
        for (const [other, id] of choices)
          if (id === v) closest = Math.min(closest, distance(other, c));
        return Math.min(closest, 5) + random(c, 482 + v) * 1.1;
      }
      const variant = pool.reduce((best, n) => (score(n) > score(best) ? n : best));
      choices.set(c, variant);
      const ally = c.near.filter((n): n is PaintCell => n?.terrain === 'windstone');
      const incoming = ally.length
        ? ally.reduce((v, n) => v + n.xy[0] - c.xy[0], 0) / ally.length
        : 0;
      const x = c.xy[0] + incoming * 0.13 + (random(c, 128) - 0.5) * 0.13,
        y = c.xy[1] + 0.16;
      const width = high ? 2.08 + random(c, 183) * 0.28 : 1.72 + random(c, 54) * 0.32;
      const height = (width * 256) / 300;
      props.push({
        owner: c.key,
        cell: c,
        art: 'windstone',
        overhang: 0.18,
        x,
        z: y / scenePitch,
        sortZ: y / scenePitch,
        width,
        height,
        draw(ctx: CanvasRenderingContext2D) {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(lee, 1);
          ctx.drawImage(
            plate,
            variant * 300,
            0,
            300,
            256,
            -width * 0.5,
            -height * 0.82,
            width,
            height,
          );
          ctx.restore();
        },
      });
    }
  }
  return props;
}

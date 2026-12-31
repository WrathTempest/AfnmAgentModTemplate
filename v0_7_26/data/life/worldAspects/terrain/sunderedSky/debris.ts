import type { WorldView } from '../../../../../types/worldAspectRendering';
import type { PaintCell } from '../../../../../screens/worldShaping/terrain/province';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import stoneURL from '../../../../../assets/worldShaping/terrain/sunderedSky/drift-stone.webp';
import { random } from '../../../../../screens/worldShaping/terrain/hex';

export async function makeDebris(cells: PaintCell[]) {
  const source = await atlasImage(stoneURL);
  const clusters: {
    x: number;
    y: number;
    pieces: { x: number; y: number; width: number; frame: number; tilt: number; phase: number }[];
  }[] = [];
  const ledges = cells
    .filter(
      (c) =>
        c.terrain === 'openSky' && c.near.some((n) => n?.biome === 'sunderedSky' && n.claimable),
    )
    .sort((a, b) => random(a, 26) - random(b, 26));
  for (const c of ledges) {
    const [x, y] = c.xy;
    if (clusters.some((p) => Math.hypot((p.x - x) * 0.88, p.y - y) < 4.8)) continue;
    const edge = c.near.find((n) => n?.biome === 'sunderedSky' && n.claimable);
    if (!edge) continue;
    const dx = x - edge.xy[0],
      dy = y - edge.xy[1];
    const count = random(c, 5) > 0.5 ? 3 : 2;
    const pieces = Array.from({ length: count }, (_, i: number) => {
      const gap = i === 0 ? -0.12 : 0.08 + 0.18 * i;
      return {
        x: x + dx * gap + (random(c, i + 9) - 0.5) * 0.4,
        y: y + dy * gap + (random(c, i + 21) - 0.5) * 0.29,
        width: (i === 0 ? 0.52 : 0.29) * (0.76 + 0.42 * random(c, i + 35)),
        frame: Math.floor(random(c, i + 47) * 6),
        tilt: (random(c, i + 66) - 0.5) * 0.9,
        phase: random(c, i + 71) * 6.28,
      };
    });
    clusters.push({ x, y, pieces });
  }
  return (ctx: CanvasRenderingContext2D, nav: WorldView, time: number) => {
    for (const g of clusters) {
      if (
        Math.abs(g.x - nav.x) > nav.w / (2 * nav.scale) + 1 ||
        Math.abs(g.y - nav.y) > nav.h / (2 * nav.scale) + 1
      )
        continue;
      for (const p of g.pieces) {
        const phase = p.phase + time * 0.16;
        ctx.save();
        ctx.translate(p.x + 0.025 * Math.cos(phase), p.y + 0.055 * Math.sin(phase));
        ctx.rotate(p.tilt + 0.06 * Math.cos(phase));
        ctx.drawImage(
          source,
          p.frame * 40,
          0,
          40,
          48,
          -p.width * 0.5,
          -p.width * 0.6,
          p.width,
          p.width * 1.2,
        );
        ctx.restore();
      }
    }
  };
}

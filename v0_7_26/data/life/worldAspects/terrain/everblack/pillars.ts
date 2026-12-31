import type { PaintCell } from '../../../../../screens/worldShaping/terrain/province';
import type { Relief } from '../../../../../screens/worldShaping/terrain/drawing';
import formationsURL from '../../../../../assets/worldShaping/terrain/everblack/pillar-formations.webp';
import facetsURL from '../../../../../assets/worldShaping/terrain/everblack/pillar-facets.webp';
import { distance, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';

const plateWidth = 300,
  plateHeight = 352;

function mineralSeams(cells: PaintCell[]) {
  const remaining = new Set(cells),
    seams: PaintCell[][] = [];
  for (const cell of cells) {
    if (!remaining.delete(cell)) continue;
    const seam = [cell];
    for (const other of seam) {
      for (const neighbor of other.near) {
        if (neighbor?.terrain === cell.terrain && remaining.delete(neighbor)) seam.push(neighbor);
      }
    }
    seams.push(seam);
  }
  return seams;
}

function root(cell: PaintCell) {
  return [
    cell.xy[0] + (random(cell, 121) - 0.5) * 0.27,
    cell.xy[1] + 0.1 + random(cell, 573) * 0.11,
  ];
}

export async function makePillars(world: { cells: PaintCell[] }) {
  const atlas = new Image(),
    facets = new Image();
  atlas.src = formationsURL;
  facets.src = facetsURL;
  await Promise.all([atlas.decode(), facets.decode()]);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const cells = world.cells.filter((c) => c.terrain === 'rubyPillar' || c.terrain === 'goldPillar');
  const props: Relief[] = [];
  for (const seam of mineralSeams(cells)) {
    const gold = seam[0].terrain === 'goldPillar';
    const prominence = (c) =>
      c.near.filter((n) => n?.terrain === c.terrain).length * 0.16 + random(c, 927);
    const crest = seam.reduce((best, c) => (prominence(c) > prominence(best) ? c : best));
    const choices = new Map();
    for (const c of [crest, ...seam.filter((c) => c !== crest)]) {
      const side = distance(c, crest),
        high = c === crest;
      const options = high ? [0, 1, 2, 3] : [1, 2, 3, 4, 5];
      const score = (n) =>
        random(c, 223 + n) -
        [...choices].reduce(
          (v, [other, choice]) => v + (choice === n ? 0.9 / distance(c, other) : 0),
          0,
        );
      const variant = options.reduce((best, n) => (score(n) > score(best) ? n : best));
      choices.set(c, variant);
      const [x, y] = root(c),
        sign = random(c, 327) > 0.49 ? -1 : 1;
      const height = high
        ? 2.25 + random(c, 495) * 0.81
        : (0.93 + random(c, 246) * 0.85) / (1 + 0.25 * (side - 1));
      const width = Math.min(2.0, height * (0.64 + random(c, 911) * 0.16));
      const catchesLight = high || random(c, 300) < 0.3;
      const period = 14 + random(c, 537) * 12,
        offset = random(c, 427) * period;
      const duration = 4.8 + random(c, 311) * 1.8;

      props.push({
        owner: c.key,
        cell: c,
        art: c.terrain,
        overhang: 0.0625,
        x,
        z: y / scenePitch,
        sortZ: y / scenePitch,
        width,
        height,
        draw(ctx: CanvasRenderingContext2D, scale, seconds = 0) {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(sign, 1);
          ctx.drawImage(
            atlas,
            variant * plateWidth,
            gold ? plateHeight : 0,
            plateWidth,
            plateHeight,
            -width / 2,
            -height * 0.9375,
            width,
            height,
          );
          const phase = ((seconds + offset) % period) / duration;
          if (catchesLight && !reducedMotion.matches && phase < 1) {
            // The six plates contain only the existing lit strokes, masked by
            // overlapping soft bands from the foot to the crown of the painting.
            const frame = phase * 5,
              first = Math.floor(frame),
              mix = frame - first;
            const strength = ctx.globalAlpha * 0.77 * Math.sin(Math.PI * phase);
            for (let i = first; i <= Math.min(5, first + 1); i++) {
              ctx.globalAlpha = strength * (i === first ? 1 - mix : mix);
              ctx.drawImage(
                facets,
                variant * 150,
                ((gold ? 6 : 0) + i) * 176,
                150,
                176,
                -width / 2,
                -height * 0.9375,
                width,
                height,
              );
            }
          }
          ctx.restore();
        },
      });
    }
  }
  return props;
}

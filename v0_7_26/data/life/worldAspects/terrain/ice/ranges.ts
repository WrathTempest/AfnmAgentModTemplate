import type {
  PaintCell,
  TerrainSurvey,
} from '../../../../../screens/worldShaping/terrain/province';
import type { WorldAtlas } from '../../../../../types/worldAspectRendering';
import type { Point } from '../../../../../screens/worldShaping/terrain/drawing';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import spire from '../../../../../assets/worldShaping/terrain/ice/snow-spire.webp';
import buttress from '../../../../../assets/worldShaping/terrain/ice/snow-buttress.webp';
import shoulder from '../../../../../assets/worldShaping/terrain/ice/snow-shoulder.webp';
import twins from '../../../../../assets/worldShaping/terrain/ice/snow-twins.webp';
import spur from '../../../../../assets/worldShaping/terrain/ice/snow-spur.webp';
import { distance, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';

const halfDepth = (Math.sqrt(3) * scenePitch) / 2;

const isRidge = (cell: PaintCell | undefined): cell is PaintCell => cell?.terrain === 'nunatak';

async function painting(name: string, url: string, art: WorldAtlas) {
  const image = await atlasImage(url);
  const levels: (HTMLCanvasElement | HTMLImageElement)[] = [image];
  while (levels[levels.length - 1].width > 50) {
    const prior = levels[levels.length - 1],
      level = document.createElement('canvas');
    level.width = Math.ceil(prior.width / 2);
    level.height = Math.ceil(prior.height / 2);
    const ctx = terrainContext(level);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(prior, 0, 0, level.width, level.height);
    levels.push(level);
  }

  // Register the foot against the original painted contour. Snow deposited
  // on the talus softens its ink but doesn't move its ground contact.
  const original = art.getImage('ridge-' + name, 220);
  const { width, height } = original;
  const data = terrainContext(original).getImageData(0, 0, width, height).data;
  const foot: Point[] = [];
  for (let x = 0; x < width; x++) {
    let y = height - 1;
    while (y >= 0 && data[(y * width + x) * 4 + 3] < 24) y--;
    if (y >= 0) foot.push([(x + 0.5) / width - 0.5, (y + 1) / width]);
  }
  return { foot, ratio: image.height / image.width, levels };
}

// Use Heartland's graph distance along a range. Opposite sides of a glacial
// trough can each have a summit even if the gap between them is narrow.
function rankRidges(cells: PaintCell[]) {
  const neighbours = new Map<PaintCell, PaintCell[]>(cells.map((c) => [c, c.near.filter(isRidge)]));
  const prominence = (c) => (neighbours.get(c)?.length ?? 0) * 0.16 + random(c, 575);
  const order = [...cells].sort((a, b) => prominence(b) - prominence(a));
  const rank = new Map();
  for (const summit of order) {
    if (rank.has(summit)) continue;
    rank.set(summit, 0);
    const queue = [summit];
    for (let i = 0; i < queue.length; i++) {
      const c = queue[i],
        depth = rank.get(c);
      if (depth === 2) continue;
      for (const n of neighbours.get(c) ?? []) {
        if (rank.has(n)) continue;
        queue.push(n);
        rank.set(n, depth + 1);
      }
    }
  }
  return { order, rank };
}

export async function makeRanges(world: TerrainSurvey, art: WorldAtlas) {
  const { order, rank } = rankRidges(world.cells.filter(isRidge));
  const paintings = new Map(
    await Promise.all(
      Object.entries({ spire, buttress, shoulder, twins, spur }).map(
        async ([name, url]): Promise<[string, Awaited<ReturnType<typeof painting>>]> => [
          name,
          await painting(name, url, art),
        ],
      ),
    ),
  );
  const selected = new Map();
  const ranges: {
    x: number;
    y: number;
    top: number;
    width: number;
    height: number;
    facing: number;
    levels: (HTMLImageElement | HTMLCanvasElement)[];
  }[] = [];
  for (const c of order) {
    const step = rank.get(c);
    const options = step === 0 ? ['buttress', 'spire'] : ['spur', 'twins', 'shoulder'];
    const score = (kind, i: number) => {
      let weight = random(c, 370 + i) * 0.45;
      for (const [other, prior] of selected) {
        const d = distance(c, other);
        if (prior === kind && d <= 3) weight += 1 / (d * d);
      }
      return weight;
    };
    const kind = options
      .map((name, i) => ({ name, score: score(name, i) }))
      .sort((a, b) => a.score - b.score)[0].name;
    selected.set(c, kind);

    const source = paintings.get(kind);
    if (!source) throw new Error('Missing glacier painting ' + kind);
    const { levels, foot, ratio } = source;
    const joined = [isRidge(c.near[2]), isRidge(c.near[0])];
    const fullWidth = joined.every(Boolean) ? 2.06 : 1.96;
    const width = fullWidth * ([0.96, 0.94, 0.88][step] + 0.07 * random(c, 725));
    const height = width * ratio;
    const facing = random(c, 681) < 0.5 ? -1 : 1;
    let top = Infinity;
    for (const [u, v] of foot) {
      const x = u * width * facing;
      const side = 2 * halfDepth * (1 - Math.abs(x));
      // Feet can overlap on a joined face. At the free outside corner, the
      // forward edge of the projected hex cuts back toward its side vertex.
      const edge = joined[x < 0 ? 0 : 1] ? halfDepth : Math.min(halfDepth, side);
      top = Math.min(top, edge - 0.022 - v * width);
    }
    const peak = { x: c.xy[0], y: c.xy[1], top: top + c.xy[1], width, height, facing, levels };
    ranges.push(peak);
  }
  ranges.sort((a, b) => a.y - b.y || a.x - b.x);
  return (ctx: CanvasRenderingContext2D, scale: number) => {
    const t = ctx.getTransform();
    for (const p of ranges) {
      if (
        (p.x + p.width / 2) * t.a + t.e < 0 ||
        (p.x - p.width / 2) * t.a + t.e > ctx.canvas.width ||
        (p.top + p.height) * t.d + t.f < 0 ||
        p.top * t.d + t.f > ctx.canvas.height
      )
        continue;
      const image =
        p.levels.findLast((level) => level.width >= p.width * scale * 1.15) ?? p.levels[0];
      ctx.save();
      ctx.translate(p.x, p.top);
      ctx.scale(p.facing, 1);
      ctx.drawImage(image, -p.width / 2, 0, p.width, p.height);
      ctx.restore();
    }
  };
}

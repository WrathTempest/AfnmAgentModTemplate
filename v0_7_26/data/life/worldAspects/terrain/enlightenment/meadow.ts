import type { IslandCell } from './layout';
import type { WorldAtlas } from '../../../../../types/worldAspectRendering';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import { offsets } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';
import nativeBounds from '../../../../../assets/worldShaping/terrain/water/land-bounds.json';
import meadowPaper from '../../../../../assets/worldShaping/terrain/islands/meadow-paper.webp';

export async function meadowMaterial(
  world: { cells: IslandCell[]; hardBiomeEdges: boolean },
  art: WorldAtlas,
) {
  const paper = await atlasImage(meadowPaper);
  const grassland = world.cells.filter((c) => c.biome === 'enlightenment' || c.coastalMeadow),
    unit = 25;
  const x = Math.floor(Math.min(...grassland.map((c) => c.xy[0]))) - 3,
    y = Math.floor(Math.min(...grassland.map((c) => c.xy[1]))) - 3;
  const w = Math.ceil(Math.max(...grassland.map((c) => c.xy[0])) - x) + 3,
    h = Math.ceil(Math.max(...grassland.map((c) => c.xy[1])) - y) + 3;
  const tints = document.createElement('canvas');
  tints.width = w * unit;
  tints.height = h * unit;
  const brush = terrainContext(tints);
  brush.setTransform(unit, 0, 0, unit, -x * unit, -y * unit);
  brush.filter = 'blur(7px)';
  const group = (terrain, colour) => {
    brush.fillStyle = colour;
    brush.fill(hexArea(grassland.filter((c) => c.terrain === terrain)));
  };
  group('forest', 'rgba(105,122,75,.30)');
  group('ridge', 'rgba(127,116,91,.27)');
  group('isleWater', 'rgba(132,146,87,.14)');
  // At the old edge, carry the actual pigment of each adjoining mainland
  // meadow into the new turf. The transition follows the existing map art.
  const [left, top, right, bottom] = nativeBounds;
  const sample = document.createElement('canvas');
  sample.width = 1;
  sample.height = 1;
  const ink = terrainContext(sample, { willReadFrequently: true });
  const coasts = world.hardBiomeEdges ? [] : grassland.filter((c) => c.coastalMeadow);
  for (const c of coasts) {
    for (const n of c.near.filter(
      (n): n is IslandCell => !!n && n.biome !== 'enlightenment' && !n.coastalMeadow,
    )) {
      const sx = ((n.xy[0] - left) / (right - left)) * art.land.width,
        sy = ((n.xy[1] / scenePitch - top) / (bottom - top)) * art.land.height;
      ink.clearRect(0, 0, 1, 1);
      ink.drawImage(art.land, sx - 3, sy - 3, 6, 6, 0, 0, 1, 1);
      const [r, g, b, alpha] = ink.getImageData(0, 0, 1, 1).data;
      if (alpha < 200) continue;
      const cx = (n.xy[0] + c.xy[0]) * 0.5,
        cy = (n.xy[1] + c.xy[1]) * 0.5;
      const fade = brush.createRadialGradient(cx, cy, 0.35, cx, cy, 1.6);
      fade.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',.95)');
      fade.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
      brush.fillStyle = fade;
      brush.fillRect(cx - 1.6, cy - 1.6, 3.2, 3.2);
    }
  }
  return (ctx: CanvasRenderingContext2D) => {
    ctx.drawImage(paper, x, y, w, h);
    ctx.drawImage(tints, x, y, w, h);
  };
}

function hexArea(cells: IslandCell[]) {
  const path = new Path2D();
  for (const c of cells) {
    for (const [i, [dx, dz]] of offsets.entries()) {
      const x = c.xy[0] + dx,
        y = c.xy[1] + dz * scenePitch;
      if (i === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    path.closePath();
  }
  return path;
}

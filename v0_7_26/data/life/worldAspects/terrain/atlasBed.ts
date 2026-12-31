import { center } from '../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../util/worldSceneSite';
import type { MineralCell } from './illusion/materialWash';
export function atlasBed(biome: string) {
  const cells: MineralCell[] = [];
  // Cover the full width of the atlas after projecting the radial graph.
  for (let q = -29; q <= 29; q++)
    for (let r = -36; r <= 36; r++) {
      const [x, z] = center({ q, r });
      if (Math.abs(z * scenePitch) > 29) continue;
      cells.push({ q, r, biome, xy: [x, z * scenePitch], key: q + ',' + r, near: [] });
    }
  return { cells, hardBiomeEdges: true };
}

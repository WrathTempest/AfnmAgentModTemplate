import type { mineralWorld } from './illusion';
import type { Site } from '../../../../../screens/worldShaping/terrain/drawing';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { crystalClumps, crystalsReady, drawCrystalGround } from './crystals';

export async function createHabitats(world: ReturnType<typeof mineralWorld>) {
  await crystalsReady();
  const objects: (ReturnType<typeof crystalClumps>[number] & {
      cell: Site;
      z: number;
      treeCells: string[];
    })[] = [],
    byCell = new Map();
  for (const cell of world.cells) {
    if (cell.terrain !== 'crystal' || cell.poi) continue;
    const roots = crystalClumps(cell, cell.xy, cell.near).map((clump) => ({
      ...clump,
      cell,
      z: clump.y / scenePitch,
      treeCells: [cell.key],
    }));
    byCell.set(cell, roots);
    objects.push(...roots);
  }
  for (const basin of world.mirrors) {
    basin.reflections = basin.shoreGroves
      .flatMap((cell) => byCell.get(cell) ?? [])
      .sort((a, b) => a.y - b.y);
  }
  return {
    objects,
    drawBed(ctx: CanvasRenderingContext2D, cell) {
      if (cell.terrain === 'crystal' && !cell.poi) drawCrystalGround(ctx, cell, cell.xy, cell.near);
    },
  };
}

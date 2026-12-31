import type {
  PaintCell,
  TerrainSurvey,
} from '../../../../../screens/worldShaping/terrain/province';
import type { WorldAtlas, WorldLandscape } from '../../../../../types/worldAspectRendering';
import { center } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { makeFloor } from './floor';
import { makeCopses } from './copses';
import { makeRelief } from './relief';
import { makeWildlife } from './wildlife';
import {
  fitUprights,
  props,
  register,
  soilCells,
} from '../../../../../screens/worldShaping/terrain/relief';
import {
  fitPattern,
  insetBeds,
  markGround,
  pattern,
  shapeTerrain,
} from '../../../../../screens/worldShaping/terrain/survey';
import halfmadePattern from '../../../../../assets/worldShaping/terrain/halfmade/pattern.json';
const unfinished = pattern(halfmadePattern);

export async function halfmade(world: TerrainSurvey, art: WorldAtlas): Promise<WorldLandscape> {
  shapeTerrain(world);
  const { q, r } = fitPattern(world, unfinished);
  insetBeds(world, 'unfinishedScarp');
  markGround(world);
  const local = register(world, q, r);

  // Preserve each continuous terrace painting. At the very edge use
  // the single-tile plates, which can turn back from the lip
  // independently. Tiles of the same axial colour are never adjacent.
  const inner = world.cells.filter((c) => !c.exposed);
  const outer: PaintCell[][] = [[], [], []];
  for (const c of world.cells) if (c.exposed) outer[(((c.q - c.r) % 3) + 3) % 3].push(c);
  const [ground, relief, wildlife, ends] = await Promise.all([
    makeFloor({ cells: soilCells(world) }),
    makeRelief({ cells: inner }),
    makeWildlife(world),
    Promise.all(outer.map((cells) => makeRelief({ cells }))),
  ]);
  const [x, z] = center({ q, r });
  const scenery = props([
    ...fitUprights(world, makeCopses(world, art).concat(ends.flat()), x, z * scenePitch),
    ...relief,
  ]);
  return {
    draw(ctx: CanvasRenderingContext2D, scale: number) {
      local(ctx, () => ground.draw(ctx, scale));
    },
    scenery(ctx: CanvasRenderingContext2D, scale: number) {
      local(ctx, () => scenery(ctx, scale));
    },
    motion(ctx: CanvasRenderingContext2D, nav, t: number) {
      local(ctx, () => {
        for (const p of wildlife) p.draw(ctx, nav.scale, t);
      });
    },
  };
}

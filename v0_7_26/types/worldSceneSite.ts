import type { Position } from './breakthrough';
import type { WorldHex } from './worldShaping';

/** Scene geometry uses hex radii. Map points are projected, ground points use x and z. */
export type WorldScenePoint = [number, number];

/** The painted surface can distinguish features sharing the same underlying tile type. */
export interface WorldSceneCell extends Pick<WorldHex, 'q' | 'r' | 'key'> {
  xy: WorldScenePoint;
  terrain: string;
  biome: string;
  near: (WorldSceneCell | undefined)[];
  shore?: (WorldScenePoint | undefined)[];
  claimable: boolean;
  fracture: boolean;
  pillar: boolean;
}

export interface WorldSceneSurvey {
  cells: WorldSceneCell[];
  byKey: Map<WorldHex['key'], WorldSceneCell>;
  mirrors?: { cells: WorldSceneCell[]; loops: WorldScenePoint[][] }[];
  isleStreams?: (WorldSceneCell[] & { outletSide: number })[];
  encounterGeometry?: {
    forgePulses?: Map<WorldHex['key'], { a: WorldScenePoint; b: WorldScenePoint }>;
    islandCrossings?: {
      start: WorldSceneCell;
      end: WorldSceneCell;
      span: WorldSceneCell[];
      shoreA: WorldScenePoint;
      shoreB: WorldScenePoint;
    }[];
    plateStrands?: { a: Position; b: Position }[];
    skyCoast?: Map<string, WorldScenePoint>;
    windWells?: Map<
      WorldHex['key'],
      { center: WorldScenePoint; point(angle: number, radius: number): WorldScenePoint }
    >;
    windFins?: Map<WorldHex['key'], { x: number; z: number; width: number; height: number }>;
  };
}

/** Local coordinates and the terrain under a performance. The projector can follow
 * a bank, constrain a walk to a ledge or put swimmers on a different path. */
export interface WorldScenePlane {
  x: number;
  z: number;
  dx: number;
  dz: number;
  altitude?: number;
  bank?: { water(along: number, t: number): WorldScenePoint };
  project(forward: number, lateral: number, swimming?: boolean): WorldScenePoint;
  surfaceLift?(point: { x: number; z: number }): number;
}

export interface WorldSceneSite extends WorldScenePlane {
  survey: WorldSceneSurvey;
  cell: WorldSceneCell;
  feature?: WorldSceneCell;
  focus?: WorldScenePoint;
  fateRim?(): { x: number; z: number; nx: number; nz: number };
}

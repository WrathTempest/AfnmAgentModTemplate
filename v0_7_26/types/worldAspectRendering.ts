import type { WorldSceneSurvey } from './worldSceneSite';
import type { WorldScenery } from './worldScenery';
import type { Position } from './breakthrough';
import type { WorldHex } from './worldShaping';
import type { WorldCalling, WorldScene } from './worldScene';

export interface WorldAspectRendering {
  /** The terrain owns the ground, relief, water and animated effects as a single composition. */
  terrain: WorldTerrain;
  water: WorldWaterDefinition;
  scenes: readonly WorldScene[];
  /** Landmarks visible to residents. Local painters can supply their own survey instead. */
  sceneTerrain?: Record<WorldFeature, string | ((cell: WorldHex) => string)>;
  prepareSites?(survey: WorldSceneSurvey, island?: WorldIsland): void;
  /** A local tradition followed by some of the residents born here. */
  affinity?: WorldCalling;
  /** Terrain available for walking and staging. Defaults to open ground. */
  walkable?: readonly WorldFeature[];
}

/** The same water can cross province boundaries. Tags are open to mods. */
export interface WorldWaterDefinition {
  tags: readonly string[];
  material?: WorldWaterMaterial;
  plumes?: readonly WorldWaterPlume[];
  /** The first matching rule on this side of a boundary wins. */
  transitions?: readonly WorldWaterTransition[];
}

/** Place one effect per connected pool of fully surrounded water hexes.
 * Share the plume definition between waters that form a single pool. */
export interface WorldWaterPlume {
  minimumCells: number;
  create(pool: Position & { cells: number }): WorldWaterEffect;
}

export interface WorldWaterTransition {
  /** A tag present only on the neighbouring water. Only one side needs to declare the rule. */
  withTag: string;
  /** Minimum projected distance from earlier transitions emitted by this water. */
  spacing: number;
  /** The contact is at the shared edge. Span ranges from a narrow stream (0) to a broad lake (1). */
  create(contact: Position & { span: number }): WorldWaterEffect;
}

/** Prepared when the water changes and drawn in map coordinates each frame. */
export type WorldWaterEffect = (
  ctx: CanvasRenderingContext2D,
  art: WorldAtlas,
  seconds: number,
) => void;

export type WorldWaterColor = readonly [red: number, green: number, blue: number];

/** River shader pigments use 0-255 channels. */
export interface WorldWaterMaterial {
  shallow: WorldWaterColor;
  deep: WorldWaterColor;
  gleam: WorldWaterColor;
  opacity?: number;
  banks?: boolean;
  floating?: boolean;
  /** A detached channel fades out instead of mixing with other floating waters. */
  isolated?: boolean;
  /** Contributions to the blended surface at the boundary of two materials. */
  frost?: number;
  thaw?: number;
  heat?: number;
  warmLight?: number;
  fall?: { speed: number; ramp?: readonly WorldWaterColor[]; glow?: boolean };
  /** Mirrored image URL exposed to the shader as surfaceMap. */
  texture?: string;
  /** GLSL that assigns ink using shallowColor, deepColor, gleamColor and the shared flow field. */
  shade?: string;
}

export interface WorldWaterClimate {
  size: number;
  /** One vertically stacked RGBA plane per four materials, in palette order. */
  data: Uint8Array;
  materials: readonly WorldWaterMaterial[];
}

export interface WorldTerrain {
  /** Solid CSS fill for the hex map when VFX are off. Defaults to the terrain's soil pigment. */
  mapColor?: string;
  scenery?: WorldScenery;
  preload?(): Promise<unknown>;
  /** Called once when the province changes. Coordinates are in projected hex radii. */
  paint(layout: WorldLayout, art: WorldAtlas): Promise<WorldLandscape>;
}

export interface WorldAtlas {
  getImage(name: string, pixels?: number): HTMLCanvasElement;
  summitArt(name: string, rock: HTMLCanvasElement, snow: number | 'full'): HTMLCanvasElement;
  land: HTMLImageElement;
}
export type WorldFeature = 'plain' | 'ridge' | 'forest' | 'lake';
/** The underlying survey describes geography. An aspect decides how to depict it. */
export interface WorldTile extends Pick<WorldHex, 'q' | 'r'> {
  terrain: WorldFeature;
  settlement?: boolean;
  landmark?: boolean;
  prominence?: number;
}
export interface WorldTerrainCell extends WorldTile {
  /** Distance to the nearest passive link. */
  clearance: number;
}

export interface WorldWaterTile extends WorldTile {
  // Unit tangent in the ground plane, along the surveyed course.
  flow?: [number, number];
  // Absolute axial key of the next hex. An empty key marks the outlet.
  downstream?: WorldHex['key'];
  depth?: number;
  qi?: boolean;
  // Exposed rock sides at the head of a single stream.
  spring?: number;
  // Offset from the first wet hex towards the neighbouring rock, before projection.
  headwater?: [number, number];
}
export interface WorldLayout {
  inside?: (x: number, y: number) => boolean;
  sharedScenery?: boolean;
  /** An existing floating shelf supplies the cliffs and cloud deck. Paint its surface only. */
  raised?: boolean;
  meadow?: (ctx: CanvasRenderingContext2D) => void;
  anchor: Pick<WorldHex, 'q' | 'r'>;
  cells: WorldTerrainCell[];
  paths: WorldTerrainCell[][];
  outlets: WorldTile[];
  catchments: WorldWaterTile[][];
}
export interface WorldView {
  climate?: WorldWaterClimate;
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
  screen: (x: number, y: number) => number[];
}
interface CurrentBatch {
  surface?: HTMLCanvasElement;
  flush(): void;
}
export interface WorldWater {
  /** Shared survey identity. Draw a catchment only once per water level. */
  channel?: WorldWater;
  cells: WorldWaterTile[];
  contains(x: number, z: number): boolean;
  draw(
    ctx: CanvasRenderingContext2D,
    view: Omit<WorldView, 'screen'> & {
      currentBatch?: CurrentBatch;
      material?: WorldWaterMaterial;
    },
    time: number,
  ): void;
}

export interface WorldIsland {
  terrain(x: number, y: number): 'isleGrass' | 'forest' | 'ridge' | 'skyChasm' | 'isleWater';
  outlet?: Position & { side: number };
  bridge?: { a: Position; b: Position };
}
type Brush = CanvasRenderingContext2D;
export interface WorldIslandArt extends WorldIsland {
  top: Path2D;
  draw(ctx: Brush): void;
  span?: (ctx: Brush) => void;
  current(ctx: Brush, t: number): void;
  falls(ctx: Brush, t: number): void;
}
/** Ground is cached. Scenery is depth sorted, and motion runs on visible frames. */
export interface WorldLandscape {
  /** Terrain and shore geometry for performances on top of the painted ground. */
  survey?: WorldSceneSurvey;
  /** Survey coordinates are province-local unless the painter works in the global atlas. */
  globalSurvey?: boolean;
  island?: WorldIslandArt;
  platforms?: Path2D;
  silhouette?: Path2D;
  rivers?: WorldWater[];
  channels?: WorldWater[];
  water?: WorldWater[];
  draw(ctx: CanvasRenderingContext2D, scale: number): void;
  detail?(ctx: Brush, scale: number): void;
  scenery?(ctx: CanvasRenderingContext2D, scale: number): void;
  motion?(ctx: CanvasRenderingContext2D, nav: WorldView, t: number): void;
}

import type { WorldWaterColor, WorldWater } from './worldAspectRendering';
import type { WorldScenePoint } from './worldSceneSite';
import type { WorldHex } from './worldShaping';

export type WorldTreeInk = (image: HTMLCanvasElement, strength: number) => HTMLCanvasElement;
export interface WorldTreeStand {
  seed: number;
  border: boolean;
  forest: boolean;
  fold: number;
  glade: number;
  rain: number;
  rock: number;
  water: number;
  /** Weight of neighbouring forest that supplies living trees. */
  neighbours: number;
}

export interface WorldWoodland {
  /** Select the sprite sheet for a stand before applying tree pigments. */
  palette?(seed: number): { getImage(name: string, pixels?: number): HTMLCanvasElement };
  /** A fringe contributes pigment to neighbouring stands. Related pigments share a group. */
  fringe?: { group: string; tint: WorldTreeInk };
  suppliesTrees?: boolean;
  groveStrength?: number;
  shadowOpacity?: number;
  /** Return undefined to leave this stand bare. */
  stand?(site: WorldTreeStand): { tint: WorldTreeInk; strength: number } | undefined;
}

export interface WorldGrove {
  cells: (Pick<WorldHex, 'key' | 'q' | 'r'> & { xy: WorldScenePoint; terrain: string })[];
  verge?: (x: number, y: number) => number;
  supported?(placement: {
    x: number;
    y: number;
    width: number;
    height: number;
    ownerKey: string;
  }): boolean;
}

export interface WorldRockReflection {
  color: readonly [number, number, number];
  strength: number;
  light?: number;
}

/** A mineral seam colors exposed rock by its luminance. */
export interface WorldMineral {
  tint: readonly [number, number, number];
  offset: readonly [number, number, number];
}

/** Shared scenery consults the owning terrain and its neighbours at each edge. */
export interface WorldScenery {
  settlements?: WorldSettlementStyle;
  woodland?: WorldWoodland;
  groves?(survey: WorldGrove): (ctx: CanvasRenderingContext2D) => void;
  meadow?: boolean;
  cinders?: boolean;
  /** Use map-wide mountains over this surface, with optional recolouring. */
  summits?: boolean;
  summitTones?: readonly [WorldWaterColor, WorldWaterColor, WorldWaterColor];
  /** Smallest projected hex radius at which fine animation remains visible. */
  motionThreshold?: number;
  dry?: {
    channels(ctx: CanvasRenderingContext2D, streams: Iterable<WorldWater>): void;
    ground(ctx: CanvasRenderingContext2D): void;
  };
  snow?: boolean;
  mist?: number;
  cliff?: { tint: readonly [number, number, number]; night?: number; mineral?: WorldMineral };
  drop?: boolean;
  reflection?: WorldRockReflection;
  rock?(name: string, pixels: number): HTMLCanvasElement;
}

/** The same materials carry through buildings, garden plots, roads and bridges. */
export interface WorldSettlementStyle {
  pool: string;
  stitched?: boolean;
  veins: [qi: string, deep: string, light: string, moss: string, leaf: string];
  soil: [red: number, green: number, blue: number, contrast: number, rutDepth: number];
  trim: string;
  leaves: string;
  herb: string;
  pigments: [soil: string, flower: string, glaze: string];
  stone?: string[];
  foliage?: WorldTreeInk;
  summitTones?: WorldScenery['summitTones'];
  snow?: boolean;
  rime?: boolean;
  floating?: boolean;
  nightSky?: boolean;
  iron?: boolean;
  obsidian?: boolean;
  crimson?: boolean;
  cinders?: boolean;
  crystal?: boolean;
}

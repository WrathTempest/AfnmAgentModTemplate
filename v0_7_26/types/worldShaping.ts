import type { WorldAtlas } from './worldAspectRendering';
import type { WorldScenery } from './worldScenery';
import type { SectBattleBuild } from './battle';
import type { Position } from './breakthrough';
import type { BattleTreasureItem } from './item';
import type { LifeForm } from './life';
import type { Realm } from './realm';
import type { Translatable } from './translatable';
import type { WorldAspect } from './worldAspect';

// Fixed geography shared by the map and the breakthrough rules.
export interface WorldHex extends Position {
  q: number;
  r: number;
  key: string;
}

export type LandmarkArt = Pick<WorldAtlas, 'getImage'> & Pick<WorldScenery, 'rock'>;

export interface WorldKeystone {
  preload?(): Promise<void>;
  /** Static ground detail beneath province markings, mountains and residents. */
  ground?(ctx: CanvasRenderingContext2D): void;
  /** Layers immediately behind and in front of the keystone, relative to its anchor. */
  terrain(ctx: CanvasRenderingContext2D, art: LandmarkArt, seconds: number): void;
  foreground?(ctx: CanvasRenderingContext2D, seconds: number): void;
  image: string;
  qitherPoints: number;
  hue: string;
  /** Heights are measured in projected map units from the province anchor. */
  marker:
    | {
        kind: 'pillar';
        foot: number;
        /** Tip to ground, relative to the visible height of the player's Soul Pillar. */
        heightRatio: number;
        /** Tip and ground contact as fractions of the source image height. */
        anchors?: [top: number, bottom: number];
      }
    | { kind: 'shard'; summit: number };
}

export interface WorldProvince extends Position {
  id: string;
  title: Translatable;
  stratum: Realm;
  rim: boolean;
  keystone?: WorldKeystone;
  /** The sole neighbour of a keystone shelf, derived from the province borders. */
  approach?: WorldProvince;
  /** Only provinces with a seat can host a development. */
  seat?: WorldHex;
  neighbors: WorldProvince[];
  cells: WorldHex[];
  boundary: Position[];
}

/** Each site owns its assignment, even when several sites use the same build or item. */
export type WorldDevelopment =
  | { kind: 'sect'; loadoutName: SectBattleBuild['name'] }
  | { kind: 'workshop'; treasureName: BattleTreasureItem['name'] }
  | { kind: 'city' }
  | { kind: 'shrine' }
  | { kind: 'altar' };

export type WorldAspectCounts = Partial<Record<WorldAspect['id'], number>>;

/** Each site contributes its connected province count to its assignment.
 * Cities, shrines and altars each share one target across all their sites. */
export interface WorldDevelopmentBonuses {
  sect: Partial<Record<SectBattleBuild['name'], WorldAspectCounts>>;
  workshop: Partial<Record<BattleTreasureItem['name'], WorldAspectCounts>>;
  city: { all: WorldAspectCounts };
  shrine: { all: WorldAspectCounts };
  altar: { all: WorldAspectCounts };
}

export type WorldProvinceState =
  | { status: 'cleansed' }
  | { status: 'claimed'; aspectId: WorldAspect['id']; development?: WorldDevelopment };

export interface WorldShapingState {
  /** Untouched provinces are infested. The Soul Pillar is separate from the provinces. */
  provinces: Partial<Record<WorldProvince['id'], WorldProvinceState>>;
  /** The pillar tile uses the major aspect until first reshaped. */
  pillarAspectId?: WorldAspect['id'];
  /** Replenished when the game calendar advances to a new month. */
  shaping: number;
  /** Realms whose Firmament border the player has defeated. */
  breachedStrata: Realm[];
  qitherPoints: number;
  unlockedSkillIds: QitherSkill['id'][];
}

/** Captured with the battle so victory resolves against the original target. */
export type WorldShapingBattle =
  { kind: 'province'; provinceId: WorldProvince['id'] } | { kind: 'firmament'; stratum: Realm };

export interface QitherSkill {
  id: string;
  displayName: Translatable;
  description: Translatable;
  icon: string;
  cost: number;
  parent?: QitherSkill;
  effect:
    | { kind: 'originTechniques' }
    | { kind: 'species'; lifeForm: LifeForm }
    | { kind: 'unitRealm'; realm: Realm };
}

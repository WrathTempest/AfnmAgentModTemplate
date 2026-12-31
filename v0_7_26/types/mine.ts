import type { Translatable } from './translatable';
import type { EventStep } from './event';
import type { ItemDesc } from './item';
import type { Rarity } from './rarity';
import type { Realm, RealmProgress } from './realm';

export const directions = ['left', 'right', 'top', 'bottom'] as const;
export type Direction = (typeof directions)[number];

export const directionOpposite: { [key in Direction]: Direction } = {
  left: 'right',
  right: 'left',
  top: 'bottom',
  bottom: 'top',
};

export const directionPoint: { [key in Direction]: Point } = {
  left: {
    x: -1,
    y: 0,
  },
  right: {
    x: 1,
    y: 0,
  },
  top: {
    x: 0,
    y: -1,
  },
  bottom: {
    x: 0,
    y: 1,
  },
};

export interface Point {
  x: number;
  y: number;
}

export interface MineChamberPoint extends Point {
  chamber: {
    name: string;
    realm: Realm;
    realmProgress: RealmProgress;
    /** Resolve authored vault chambers without adding them to the random pool. */
    vaultId?: string;
    vaultNodeId?: string;
  };
  /** Map icon scale, used for prominent vault encounters. */
  size?: number;
}

export interface MineTile extends Point {
  /** Authored layout occupying this tile. Persisted with its generated network. */
  vaultId?: string;
  chambers: MineChamberPoint[];
  edges: { [key in Direction]: Point[] };
  chamberConnections: { src: string; dst: string }[];
  edgeConnections: { chamber: string; edge: string; direction: Direction }[];
}

export type MineChamber =
  | OreChamber
  | EventChamber
  | RandomDropChamber
  | ReleaseLockedChamber
  | SpiritStoneChamber
  | VeinChamber;

interface BaseChamber {
  icon: string;
  name: string;
  displayName?: Translatable;
  description: Translatable;
  rarity: Rarity;
  condition: string;
  isUnique?: boolean;
  /** If set, the chamber is only considered completed for pathing purposes when this game flag is truthy */
  completeFlag?: string;
  /** Checked before spending travel costs, independently of the spawn condition. */
  entryRequirement?: ({ condition: string } | { requiredVaultNodes: string[] }) & {
    description: Translatable;
  };
  /** If set, quantity-based drops are scaled: Middle = ×1.5, Late = ×2 */
  realmProgress?: RealmProgress;
  /**
   * For unique chambers only: spawn this chamber in the same horizontal column
   * as a previously-placed unique chamber, within ±maxOffset tiles. Used to make
   * a deeper unique read as vertically below an earlier one.
   */
  anchorToUnique?: { name: string; maxOffset: number };
  /**
   * Overrides the rarity-derived spawn weight during tile generation. Values
   * below 1 make a chamber rarer than any rarity tier allows; used by ore veins
   * to appear far less often than ordinary chambers.
   */
  spawnWeight?: number;
  /** Makes the chamber detectable by the Vein-Finding Bell from nearby. */
  bellSignal?: 'goldwalker';
}

export interface OreChamber extends BaseChamber {
  kind: 'ore';
  ores: { item: string; rarity: Rarity }[];
  quantity: number;
  /** When true, no ore vein is derived from this deposit during vein injection. */
  noVein?: boolean;
  veinIcons?: Partial<Record<Rarity, string>>;
}

export interface SpiritStoneChamber extends BaseChamber {
  kind: 'spiritStone';
  amount: string;
}

/**
 * A rare ore vein. Reaching it offers the choice to install an ore extractor,
 * which permanently mines its ore each month until collected from the mine
 * screen. The `ore` is the item name extracted and `oreRarity` drives how rare
 * the vein itself is to spawn.
 */
export interface VeinChamber extends BaseChamber {
  kind: 'vein';
  ore: string;
  oreRarity: Rarity;
}

interface EventChamber extends BaseChamber {
  kind: 'event';
  event: EventStep[];
}

interface RandomDropChamber extends BaseChamber {
  kind: 'random';
  items: { item: ItemDesc; rarity: Rarity }[];
  quantity: number;
  intro: string;
  outro: string;
}

interface ReleaseLockedChamber extends BaseChamber {
  kind: 'locked';
}

export interface UncutStone {
  item: ItemDesc;
  image: string;
  id: string;
  position: { x: number; y: number };
  isUnveiled: boolean;
  rotation: number;
  isFlipped: boolean;
  boughtBy?: 'PLAYER' | 'NPC1' | 'NPC2';
}

export interface CuttingParticipant {
  image: string;
}

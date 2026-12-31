import { AmbienceName, MusicName } from './audio';
import type { Buff } from './buff';
import type { EnemyEntity } from './entity';
import type { FlareItem } from './item';
import type { Direction, MineChamber, MineChamberPoint, Point } from './mine';
import type { Realm, RealmProgress } from './realm';
import type { Translatable } from './translatable';

export interface MineStratum {
  realm: Realm;
  progress: RealmProgress;
}

/** A fixed network occupying one 9-by-9 mine tile. */
export interface MineVault {
  id: string;
  name: Translatable;
  /** Map artwork stretched over the tile, behind its nodes and connections. */
  background: string;
  nodes: (Point & { id: string; chamber: MineChamber; size?: number })[];
  /** Undirected connections, using node IDs. No random internal links are added. */
  connections: { src: string; dst: string; waypoints?: Point[] }[];
  /** Tile-local route points from the entrance node toward each outside tile. */
  entryPaths?: Partial<Record<Direction, Point[]>>;
  /** Node for the sole outside passage when `entrances` is omitted or empty. */
  entryNode: string;
  /** Each configured direction adds one outside passage attached to its selected node. */
  entrances?: Partial<Record<Direction, string>>;
  spawn: {
    /** Parent vault ID. Reserve the same tile column at this vault's authored stratum. */
    belowVault?: string;
    strata: MineStratum[];
    /** Independent probability per eligible newly generated tile, from 0 to 1. */
    chance: number;
    /** Maximum placements per mine/save. Defaults to one. Null means unlimited. */
    maxSpawns?: number | null;
    /** Inclusive bounds in tile coordinates, not chamber coordinates. */
    bounds?: { minX?: number; maxX?: number; minY?: number; maxY?: number };
    /** Minimum Manhattan distance in tiles between copies of this vault. */
    minSpacing?: number;
  };
}

export interface MineConfig {
  /** Stable identifier used as the redux key for this mine's state. */
  id: string;
  /** Title shown on the mine chart dialog. */
  chartTitle: Translatable;
  /** Location name written into events that originate inside this mine. */
  locationName: string;
  /** Per-realm/progress chamber pools. */
  chambers: { [key in Realm]?: { [key in RealmProgress]?: MineChamber[] } };
  vaults?: MineVault[];
  /** Per-realm pathing-monster pools used in inter-chamber combat. */
  pathingMonsters: { [key in Realm]?: EnemyEntity[] };
  /**
   * Strata in depth order (top → bottom). The y/9 stratum index uses this
   * directly, so the first entry is the surface stratum.
   */
  depthStrata: MineStratum[];
  /**
   * Optional sickness buff applied per delve. Stack count scales with the
   * stratum's distance from the surface (same rule as Shadow Sickness:
   * stratumIndex+1, minus 1 for the very first sub-stratum).
   */
  sicknessBuff?: Buff;
  /** Game flag tracking the highest sickness-stack count ever applied. */
  sicknessFlag?: string;
  /**
   * Stacks of `sicknessBuff` applied per delve. Receives the chamber's
   * realm/progress so configs can scale by depth.
   */
  sicknessStacks?: (realm: Realm, progress: RealmProgress) => number;
  /** Game flag tracking the deepest stratum the player has reached. */
  depthFlag: string;
  /** Flare item consumed when delving into a chamber. */
  flareItem: FlareItem;
  /** Optional override for the mine entrance image shown on the chart. */
  entranceImage?: string;
  /** Combat intro flavor text used when fighting through corridors. */
  combatIntroText: string;
  /** Victory flavor text after pathing combat. */
  combatVictoryText: string;
  /** Defeat flavor text after pathing combat. */
  combatDefeatText: string;
  /** Music cue name (resolved against musicMap in AppRouter). */
  music: MusicName;
  /** Ambience cue name (resolved against ambienceMap in AppRouter). */
  ambience: AmbienceName;
}

export const getMineStratumIndex = (y: number): number => Math.floor(y / 9);

export const getMineStratumAt = (config: MineConfig, y: number): MineStratum | undefined => {
  return config.depthStrata[getMineStratumIndex(y)];
};

/** Vault definitions stay separate from the ordinary random chamber pools. */
export const getMineChamber = (
  config: Pick<MineConfig, 'chambers' | 'vaults'>,
  reference: MineChamberPoint['chamber'],
): MineChamber | undefined => {
  if (reference.vaultId) {
    return config.vaults
      ?.find((vault) => vault.id === reference.vaultId)
      ?.nodes.find((node) => node.id === reference.vaultNodeId)?.chamber;
  }
  return config.chambers[reference.realm]?.[reference.realmProgress]?.find(
    (chamber) => chamber.name === reference.name,
  );
};

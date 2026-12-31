import { Buff } from './buff';
import { EnemyEntity } from './entity';
import { EventStep } from './event';
import { ItemDesc } from './item';
import { Rarity } from './rarity';
import { Translatable } from './translatable';

export const expeditionBaseCost = 87500;

export const expeditionDirections = ['left', 'right', 'top', 'bottom'] as const;
export type ExpeditionDirection = (typeof expeditionDirections)[number];

export const expeditionDirectionOpposite: { [key in ExpeditionDirection]: ExpeditionDirection } = {
  left: 'right',
  right: 'left',
  top: 'bottom',
  bottom: 'top',
};

export const expeditionDirectionPoint: { [key in ExpeditionDirection]: ExpeditionPoint } = {
  left: {
    x: -1,
    y: 0,
  },
  right: {
    x: 2,
    y: 0,
  },
  top: {
    x: 0,
    y: -1,
  },
  bottom: {
    x: 0,
    y: 2,
  },
};

export interface ExpeditionPoint {
  x: number;
  y: number;
}

export type RoleRarity = Rarity;

export const RoleRarityWeight: Record<RoleRarity, number> = {
  mundane: 30,
  qitouched: 30,
  empowered: 25,
  resplendent: 20,
  incandescent: 10,
  transcendent: 3,
};

export type Roles = 'fighter' | 'healer' | 'surveyor' | 'archaeologist' | 'stabilizer' | 'qiflow';

export const rolesToName: Record<Roles, string> = {
  fighter: 'Fighter',
  healer: 'Healer',
  surveyor: 'Surveyor',
  archaeologist: 'Archeologist',
  stabilizer: 'Stabilizer',
  qiflow: 'Qi Manipulator',
};

export const roleDescription: Record<Roles, string> = {
  fighter: 'Assists in limiting the prowess of fierce foes',
  healer: 'Aids recuperation while resting',
  surveyor: 'Analyzes signs of ambushes and plots routes avoiding them',
  archaeologist: 'Utilizes expedition records to locate additional treasures',
  stabilizer: 'Trained in placing spatial nodes that dampen the negative effects of spatial destabilization',
  qiflow: "Senses minute qi flow changes and manipulates them to the team's advantage",
};

export const RoleWeight: Record<Roles, number> = {
  healer: 25,
  archaeologist: 25,
  surveyor: 20,
  stabilizer: 15,
  fighter: 10,
  qiflow: 5,
};

export type MemberRole = { role: Roles; rarity: RoleRarity };

export type TeamMember = { name: string; displayName: Translatable; buff?: Buff; role: MemberRole };

export type ExpeditionTeam = TeamMember[];

// Needs to be moved out of types
// export const tileDescription: Record<ExpeditionTileTypes, Translatable> = {
//   entrance: 'The entrance of this region.',
//   exit: 'The exit of this region.',
//   extract: 'Items can be extracted here.',
//   combat: 'Encounter enemies here.',
//   rest: 'Rest and recuperate here.',
//   treasure: 'Natural or wonderous treasures are located here.',
//   boss: 'Encounter a brutal fight here.',
//   buff: 'Empowering energies fill this area.',
//   debuff: 'Corrupting energies fill this area.',
//   challenge: '⚠Extreme danger detected⚠',
//   puzzle: 'Profound arrays obscure this area.',
//   boonBane: '???',
// };

export interface TileMonsters {
  combat: EnemyEntity[];
  boss: EnemyEntity[];
  challenge: EnemyEntity[];
}

export type ExpeditionTileTypes =
  | 'entrance'
  | 'exit'
  | 'extract'
  | 'combat'
  | 'rest'
  | 'treasure'
  | 'boss'
  | 'buff'
  | 'debuff'
  | 'challenge'
  | 'puzzle'
  | 'boonBane';

export interface ExpeditionTilePoint extends ExpeditionPoint {
  name: string;
}

export interface ExpeditionTile extends ExpeditionPoint {
  expeditionTiles: ExpeditionTilePoint[];
  edges: { [key in ExpeditionDirection]: ExpeditionPoint[] };
  tileConnections: { src: string; dst: string }[];
  edgeConnections: { tile: string; edge: string; direction: ExpeditionDirection }[];
}

export type ExpeditionTiles =
  | EntranceTile
  | ExitTile
  | ExtractTile
  | CombatTile
  | RestTile
  | TreasureTile
  | BossTile
  | BuffTile
  | DebuffTile
  | ChallengeTile
  | PuzzleTile
  | BoonBaneTile;

interface BaseTile {
  name: string;
  icon: string;
  bg: string;
  description: Translatable;
  rarity: Rarity;
  intro: EventStep[];
}

export interface EntranceTile extends BaseTile {
  kind: 'entrance';
}

export interface ExitTile extends BaseTile {
  kind: 'exit';
}

export interface ExtractTile extends BaseTile {
  kind: 'extract';
  extractCount: number;
}

export interface CombatTile extends BaseTile {
  kind: 'combat';
  modifier?: number;
  enemyCount?: number;
  items?: { item: ItemDesc; count: number }[];
}

export interface RestTile extends BaseTile {
  kind: 'rest';
  baseRestore: number;
}

export interface TreasureTile extends BaseTile {
  kind: 'treasure';
}

export interface BossTile extends BaseTile {
  kind: 'boss';
  modifier?: number;
  items?: { item: ItemDesc; count: number }[];
}

export interface BuffTile extends BaseTile {
  kind: 'buff';
}

export interface DebuffTile extends BaseTile {
  kind: 'debuff';
}

export interface ChallengeTile extends BaseTile {
  kind: 'challenge';
  modifier?: number;
  items?: { item: ItemDesc; count: number }[];
}

export interface PuzzleTile extends BaseTile {
  kind: 'puzzle';
  enemies?: boolean;
}

export interface BoonBaneTile extends BaseTile {
  kind: 'boonBane';
}

export interface ItemWCount {
  item: ItemDesc;
  count: number;
}

export interface NpcPoints {
  name: Translatable;
  points: number;
}

export interface TeamPoints {
  playerPoints: number;
  npcPoints: NpcPoints[];
}

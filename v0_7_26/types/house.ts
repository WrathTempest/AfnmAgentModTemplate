import type { Translatable } from './translatable';
import type { SvgIconTypeMap } from '@mui/material';
import type { OverridableComponent } from '@mui/material/OverridableComponent';
import type { ScreenEffectType } from './ScreenEffectType';
import type { Buff } from './buff';
import type { CraftingBuff } from './craftingBuff';
import type { ItemDesc, TransportSealItem } from './item';
import type { Rarity } from './rarity';
import type { Realm } from './realm';

export interface House {
  name: string;
  description: Translatable;
  background: string;
  screenEffect: ScreenEffectType;
  transportSeal: TransportSealItem;
  qiDensity: number;
  fixedRooms: Room[];
  freeRooms: string;
  upgrades?: HouseUpgrade[];
}

export interface HouseData {
  densityFormation: ItemDesc | undefined;
  rooms: (RoomDef | undefined)[];
  upgradeLevel?: number;
}

export interface HouseUpgrade {
  condition: string;
  description?: Translatable;
  qiDensity?: number;
  fixedRooms?: Room[];
  freeRooms?: string;
}

export interface RoomDef {
  name: string;
  buildingMonths: number;
}

export type Room =
  BuffRoom | CraftingRoom | CompendiumRoom | HealerRoom | TeleportRoom | CompressionAltarRoom;

interface RoomBase {
  name: string;
  displayName?: Translatable;
  description: Translatable;
  realm: Realm | 'any';
  rarity: Rarity;
  icon: OverridableComponent<SvgIconTypeMap<{}, 'svg'>>;
  buildMonths: number;
  valueTier?: number;
  /** Additional effect strength for other rooms in this house. */
  otherRoomEffectBonus?: number;
}

export interface BuffRoom extends RoomBase {
  kind: 'buff';
  buffs: Buff[];
  moneyCost: number;
}

export interface CraftingRoom extends RoomBase {
  kind: 'crafting';
  buffs: CraftingBuff[];
  moneyCost: number;
}

export interface CompendiumRoom extends RoomBase {
  kind: 'compendium';
}

export interface HealerRoom extends RoomBase {
  kind: 'healer';
}

export interface TeleportRoom extends RoomBase {
  kind: 'teleport';
}

/** A compression altar built inside a house. Lets the player compress their
 *  core exactly like the world-location altars, but tracked per house name
 *  rather than per location, so building one in every house lets each grant
 *  its breakthrough bonus. The enemy buff and breakthrough reward are shared
 *  constants for every compression altar room (see `compressionAltarRoom.ts`),
 *  so this kind carries no extra data. */
export interface CompressionAltarRoom extends RoomBase {
  kind: 'compressionAltar';
}

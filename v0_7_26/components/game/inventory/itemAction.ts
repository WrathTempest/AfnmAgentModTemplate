import type { ReactNode } from 'react';
import type { AppDispatch } from '../../../store';
import type { BreakthroughState } from '../../../types/breakthrough';
import type { SoundEffectName } from '../../../types/audio';
import type { Item, TechniqueCrystalItem } from '../../../types/item';
import type { Technique } from '../../../types/technique';
import type { BattleArt } from '../../../types/battleArt';
import type { CombatEntity, PlayerEntity } from '../../../types/entity';
import type { CharactersState, InventoryState } from '../../../types/reduxState';
import type { InventoryActionGroup } from '../../../types/inventoryActions';

export type OpenItem = {
  item: TechniqueCrystalItem;
  onComplete: () => void;
} & ({ kind?: 'technique'; data: Technique } | { kind: 'battleArt'; data: BattleArt });

export interface ItemActionContext {
  getCombatEntity?: () => CombatEntity;
  item: Item;
  player: PlayerEntity;
  inventory: InventoryState;
  breakthrough: BreakthroughState;
  characters?: CharactersState;
  knownManuals: { name: string }[];
  knownBattleArts?: readonly string[];
  flags: Record<string, number>;
  dispatch: AppDispatch;
  setResult: (result: ReactNode) => void;
  setClicked: (clicked: boolean) => void;
  openCrystals?: () => void;
  setDoEnchant?: (doEnchant: boolean) => void;
  setDoEnchantItem?: (doEnchantItem: boolean) => void;
  setDoUpgrade?: (doUpgrade: boolean) => void;
  setDoAppearanceChange?: (doAppearanceChange: boolean) => void;
  openStatRedistribution?: () => void;
  playSfx: (sound: SoundEffectName) => void;
  usageRestricted: boolean;
}

export interface ItemActionResult {
  groups: InventoryActionGroup[];
}

export type ItemActionHandler = (context: ItemActionContext) => ItemActionResult;

import type { Rarity } from './rarity';
import type { Realm } from './realm';
import type { UpgradeCraftingTechniqueMastery } from './craftingTechnique';
import type { Translatable } from './translatable';
import type { Item, ItemDesc } from './item';
import type { SectDiscipleRank } from './sect';

export interface Auction {
  characters: AuctionCharacterData[];
  items: AuctionItem[];
}

export interface AuctionItem {
  item: ItemDesc;
  fullPrice: number;
  startPrice: number;
  step: number;
  currentPrice: number;
  isPlayerItem?: boolean;
}

export interface AuctionItemDef {
  item: Item;
  chance: number;
  condition: string;
  countOverride?: number;
  countMultiplier?: number;
  costMultiplier?: number;
}

export interface AuctionCharacter {
  name: string;
  displayName?: Translatable;
  allegiance: string;
  image: string;

  funds: { min: number; max: number };
  minSpend: number;
  maxSpend: number;

  opener: {
    none: string[];
    low: string[];
    medium: string[];
    high: string[];
  };
  bowOut: string[];
  bid: string[];

  /** Optional condition expression evaluated against game flags. If falsy, the character is excluded from the pool. */
  condition?: string;

  /** Present when this bidder is backed by a generated member of the sect roster. */
  sectDiscipleId?: string;
}

export type AuctionCharacterProfile = Pick<
  AuctionCharacter,
  'funds' | 'minSpend' | 'maxSpend' | 'opener' | 'bowOut' | 'bid'
> & {
  rank: SectDiscipleRank;
  sex?: 'male' | 'female';
};

export interface AuctionCharacterData {
  character: AuctionCharacter;

  startFunds: number;
  remainingFunds: number;

  bidDesirePenalty: number;
  abilityDesirePenalty: number;

  speech?: Speech;
}

export interface Speech {
  text: Translatable;
  id: number;
  persistent: boolean;
}

export interface AuctionAbility {
  name: string;
  icon: string;

  unlockCondition: string;

  cost: number;
  resourceCost?: {
    name: string;
    amount: number;
  };

  tooltip: Translatable;
  upgradeMasteries?: Record<string, AuctionMasteryRarityMap>;
  effects: AuctionAbilityEffect[];
}

export type AuctionAbilityEffect =
  DesireAbilityEffect | BuildResourceAbilityEffect | EliminateAbilityEffect;

export type AuctionEffectTargetting = 'all' | 'lowestDesire' | 'highestDesire';

export interface DesireAbilityEffect {
  upgradeKey?: string;
  kind: 'desire';
  targetting: AuctionEffectTargetting;
  desireChange: number;
}

export interface BuildResourceAbilityEffect {
  upgradeKey?: string;
  extraStackChance?: { upgradeKey: string; value: number };
  kind: 'resource';
  resource: string;
  amount: number;
}

export interface EliminateAbilityEffect {
  kind: 'eliminate';
  targetting: AuctionEffectTargetting;
}

export interface AuctionResource {
  name: string;
  icon: string;
  colour: string;

  tooltip: Translatable;
  bidMult?: number;
  degeneration?: 'bid' | 'item';
}

export type AuctionMastery =
  | { kind: 'bidPower' | 'bigSpender'; percentage: number; amount: number }
  | { kind: 'desire'; change: number }
  | UpgradeCraftingTechniqueMastery;

export type AuctionMasteryRarityMap = Record<Rarity, AuctionMastery | undefined> & {
  rarity: Rarity;
  condition?: string;
};

export type AuctionMasteryKindMap = Record<
  AuctionAbilityEffect['kind'],
  Record<string, AuctionMasteryRarityMap>
>;
export type AuctionMasteryPool = Record<Exclude<Realm, 'mundane'>, AuctionMasteryKindMap>;

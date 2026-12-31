import type { Translatable } from './translatable';
import type { Destiny } from './destiny';
import type { Item } from './item';
import type {
  CombatStatistic,
  CraftingStatistic,
  PhysicalStatistic,
  Scaling,
  SocialStatistic,
} from './stat';

export interface Background {
  name: string;
  description: Translatable;
  physicalStats?: Partial<Record<PhysicalStatistic, number>>;
  socialStats?: Partial<Record<SocialStatistic, number>>;
  charismaMultiplier?: number;
  rawStats?: Partial<Record<CombatStatistic | CraftingStatistic, Scaling>>;
  reputation?: Record<string, number>;
  spiritualRoot?: number;
  spiritStones?: number;
  sectFavour?: number;
  items?: Item[];
  destinies?: Destiny[];
  flags?: { flag: string; value: number }[];
  techniques?: string[];
  craftingActions?: string[];
}

/** A selectable starting reward bundle. Legacy teen backgrounds retain all grants. */
export interface StartingTreasure extends Background {
  items: Item[];
}

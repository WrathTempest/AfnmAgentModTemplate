import type { Translatable } from './translatable';
import type { SvgIconTypeMap } from '@mui/material';
import type { OverridableComponent } from '@mui/material/OverridableComponent';
import type { EventStep } from './event';
import type { Item } from './item';
import type { ShopItem } from './location';
import type { ScreenEffectType } from './ScreenEffectType';

export interface GuildMission {
  quest: string;
  condition: string;
}

export interface Guild {
  name: string;
  displayName?: Translatable;
  description: Translatable;
  icon: string;
  /** High-resolution emblem for the large central guild display. */
  largeIcon?: string;
  image: string;
  backgroundLocation: string;
  screenEffect: ScreenEffectType;
  ranks: Record<number, string>;
  rankShop: Record<number, ShopItem[]>;
  rankQuests: Record<number, GuildMission[]>;
  reputationToPromote: Record<number, number>;
  promotionQuests: Record<number, { title: string; steps: EventStep[] }>;
  /**
   * The token currency used by this guild's shop. When set (and at least one
   * `rankShop` item declares a `tokenCost`), the whole shop switches from spirit
   * stones to this token: balance, prices and purchases are all in tokens.
   * Because the switch is shop-wide, EVERY item in `rankShop` must declare a
   * `tokenCost` per unit; an item left without one would be charged its
   * spirit-stone price in tokens instead.
   */
  token?: Item;
  interactions?: {
    name: string;
    icon: OverridableComponent<SvgIconTypeMap<{}, 'svg'>>;
    requiredRank: number;
    steps: EventStep[];
  }[];
}

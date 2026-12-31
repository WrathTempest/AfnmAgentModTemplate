import type { BattleBuff } from './battleArt';
import type { Buff } from './buff';
import type { BattleTreasureItem } from './item';
import type { Translatable } from './translatable';
import type { WorldAspectRendering } from './worldAspectRendering';

/**
 * Schedule of essences an aspect produces each month. `perMonth` may be
 * fractional (0.5 means one stack every two months); the
 * `accumulatePendingEssence` reducer drains progress when it crosses 1.
 */
export interface WorldAspectEssence {
  essence: string;
  perMonth: number;
}

export interface BaseDevelopmentThreshold {
  /** Connected provinces shaped with this aspect, including the development site. */
  requiredProvinces: number;
}

export interface SectDevelopmentThreshold extends BaseDevelopmentThreshold {
  buff: BattleBuff;
}

export interface WorkshopDevelopmentThreshold extends BaseDevelopmentThreshold {
  upgradeTreasure: (treasure: BattleTreasureItem) => BattleTreasureItem;
}

export interface CityDevelopmentThreshold extends BaseDevelopmentThreshold {
  buff: BattleBuff;
}

export interface ShrineDevelopmentThreshold extends BaseDevelopmentThreshold {
  buff: Buff;
}

export interface AltarDevelopmentThreshold extends BaseDevelopmentThreshold {
  buff: Buff;
}

export interface DevelopmentThresholds {
  sect: SectDevelopmentThreshold[];
  workshop: WorkshopDevelopmentThreshold[];
  city: CityDevelopmentThreshold[];
  shrine: ShrineDevelopmentThreshold[];
  altar: AltarDevelopmentThreshold[];
}

/**
 * One reality aspect available for the player's Life Flourishing inner world.
 * Mods register major and minor aspects with actions.addWorldAspect.
 */
export interface WorldAspect {
  id: string;
  displayName: Translatable;
  description: string;
  /** GameLocation name. The location's `image` is the World tab background and its `icon` is the aspect picker icon. */
  location: string;
  essenceGeneration: WorldAspectEssence[];
  developmentThresholds: DevelopmentThresholds;
  rendering: WorldAspectRendering;
  /**
   * Marks this aspect as a minor aspect. Minor aspects are only available
   * through the manual expansion unlock; they cannot be chosen as the main
   * world aspect. They can be placed into minor aspect slots alongside major
   * aspects to generate their essences at full per-month rate.
   */
  minor?: boolean;
}

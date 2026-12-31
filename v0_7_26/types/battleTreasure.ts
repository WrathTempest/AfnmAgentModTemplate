import type { BattleSide } from './battle';
import type {
  BattleArtCondition,
  BattleArtEffect,
  BattleArtTargetting,
  BattleStat,
  BattleTargetSelection,
} from './battleArt';
import type { BattleTreasureItem } from './item';
import type { Scaling } from './stat';
import type { TechniqueVfx } from './vfx';
import type { Translatable } from './translatable';

export interface BattleTreasureReaction {
  /** Uses the same unit events as battle arts and buffs. */
  trigger: string;
  /** Only react when a surviving unit crosses below this percentage of Health. */
  healthBelow?: number;
  condition?: BattleArtCondition;
  every?: number;
  once?: boolean;
  cooldown?: number;
  /** Counters, cooldowns and once-only uses are independent per unit by default. */
  scope?: 'unit' | 'side';
  effects: BattleArtEffect[];
  targetting?: BattleArtTargetting;
  caster?: 'holder' | 'owner' | 'source';
  martialResource?: string;
  specialResource?: string;
  accumulate?: { amount: Scaling; threshold: Scaling };
  requireUseful?: boolean;
  retainProgress?: boolean;
}

export interface BattleTreasureEffects {
  family?: string;
  vfx?: TechniqueVfx[];
  stats?: Partial<Record<BattleStat, Scaling>>;
  targetting?: BattleArtTargetting;
  triggeredEffects?: BattleTreasureReaction[];
  intervalEffects?: {
    interval: number;
    perUnit?: boolean;
    condition?: BattleArtCondition;
    effects: BattleArtEffect[];
    start?: number;
    once?: boolean;
    casterSelection?: BattleTargetSelection;
    casterCondition?: BattleArtCondition;
    targetting?: BattleArtTargetting;
    requireUseful?: boolean;
  }[];
  colour: string;
  tooltip?: Translatable;
  tooltipBonuses?: { when: string; tooltip: Translatable }[];
  allowTriggeredTreasures?: boolean;
  grantsFinisherQi?: boolean;
  conditionalStats?: {
    condition: BattleArtCondition;
    stats: Partial<Record<BattleStat, Scaling>>;
  }[];
}

export interface BattleTreasureSlot {
  side: BattleSide;
  slot: number;
  definition: BattleTreasureItem;
}

/** Kept in snapshots so resuming never resets a reaction or a pulse. */
export interface ActiveBattleTreasure extends BattleTreasureSlot {
  progress: Record<string, { count: number; uses: number; readyAt: number }>;
  nextTicks: number[];
}

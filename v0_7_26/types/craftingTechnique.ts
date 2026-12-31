import type { Translatable } from './translatable';
import type { CraftingBuff, CraftingTechniqueCondition } from './craftingBuff';
import type { Rarity } from './rarity';
import type { Realm } from './realm';
import type { Scaling } from './stat';
import type { CraftingCondition, RecipeConditionEffect, RecipeHarmonyType } from './crafting';

export const craftingTechniqueType = ['fusion', 'refine', 'stabilize', 'support'] as const;
export type CraftingTechniqueType = (typeof craftingTechniqueType)[number];

export type CraftingConditionEffect =
  | IntensityConditionEffect
  | ControlConditionEffect
  | PoolConditionEffect
  | StabilityConditionEffect
  | ChanceConditionEffect;

export type IntensityConditionEffect = {
  kind: 'intensity';
  multiplier: number;
};

export type ControlConditionEffect = {
  kind: 'control';
  multiplier: number;
};

export type PoolConditionEffect = {
  kind: 'pool';
  multiplier: number;
};

export type StabilityConditionEffect = {
  kind: 'stability';
  multiplier: number;
};

export type ChanceConditionEffect = {
  kind: 'chance';
  bonus: number;
};
export interface KnownCraftingTechniqueMastery {
  name: string;
  tier: Rarity;
}

export interface KnownCraftingTechnique {
  technique: string;
  mastery?: KnownCraftingTechniqueMastery[];
}

export interface CraftingTechnique {
  name: string;
  displayName?: Translatable;
  icon: string;
  poolCost: number;
  noQiCost?: boolean;
  toxicityCost?: number;
  /** Qi Droplets consumed when this action is used. Mirrors combat technique droplet costs. */
  dropletCost?: number;
  stabilityCost: number;
  noMaxStabilityLoss?: boolean;
  maxStabilityLossTooltip?: string;
  successChance: number;
  cooldown: number;
  buffCost?: {
    buff: CraftingBuff;
    amount: number;
  };
  conditionRequirement?: CraftingCondition;
  /** When true, only usable on the first action of a craft (step 0). */
  firstActionOnly?: boolean;
  /** When set, only usable while current stability is strictly greater than this value. */
  minStability?: number;
  buffRequirement?: {
    buff: CraftingBuff;
    amount: number;
  };
  effects: CraftingTechniqueEffect[];
  /**
   * Effect blocks that listen for crafting triggers the way `effects` and the
   * `onFusion` / `onRefine` / `onStabilize` / `onSupport` blocks don't. Fires
   * when a matching trigger (e.g. `stackGained.{buffName}`,
   * `stackLost.{buffName}`, `poolSpent`) is dispatched anywhere in the craft,
   * not just from inside this technique's own effects. A technique can
   * therefore react to a specific buff gaining or losing stacks for reasons
   * unrelated to the action the player just took. Each block runs its
   * `effects` as if they were this technique's own.
   */
  triggeredEffects?: { trigger: string; effects: CraftingTechniqueEffect[] }[];
  type: CraftingTechniqueType;
  realm: Realm;

  tooltip?: string;

  /**
   * Set if this is the 'origin' technique that creates a buff used by OTHER techniques. Should
   * only ever be set on the 'initiator' technique of a package of techniques built around the buff.
   */
  showCreatesBuff?: boolean;

  /** When true, the action is disabled if any of its createBuff effects would
   *  push the buff's existing stacks past `maxStacks`. The action button also
   *  shows a 'max' overlay in that state. */
  disableAtMaxStacks?: boolean;

  currentCooldown: number;
  justClicked?: true;

  mastery?: CraftingTechniqueMastery[];
  masteryKindPools?: CraftingTechniqueEffectKind[];
  upgradeMasteries?: { [key: string]: CraftingTechniqueMasteryRarityMap };
  upgradeKey?: string;
}

export type CraftingTechniqueEffectKind =
  | 'completion'
  | 'perfection'
  | 'stability'
  | 'maxStability'
  | 'pool'
  | 'createBuff'
  | 'consumeBuff'
  | 'cleanseToxicity'
  | 'modifyBuffGroup';

export type CraftingTechniqueEffect =
  | CompletionEffect
  | PerfectionEffect
  | StabilityEffect
  | PoolEffect
  | CreateBuffEffect
  | ConsumeBuffEffect
  | CleanseToxicityEffect
  | ModifyBuffGroupEffect
  | MaxStabilityEffect;

interface BaseCraftingEffect {
  kind: CraftingTechniqueEffectKind;
  condition?: CraftingTechniqueCondition;
}

interface CompletionEffect extends BaseCraftingEffect {
  kind: 'completion';
  amount: Scaling;
  /** Defaults to true. Disable crits for completion derived from another critted gain. */
  canCrit?: boolean;
}

interface PerfectionEffect extends BaseCraftingEffect {
  kind: 'perfection';
  amount: Scaling;
}

interface StabilityEffect extends BaseCraftingEffect {
  kind: 'stability';
  amount: Scaling;
}

interface MaxStabilityEffect extends BaseCraftingEffect {
  kind: 'maxStability';
  amount: Scaling;
}

interface PoolEffect extends BaseCraftingEffect {
  kind: 'pool';
  amount: Scaling;
}

interface CleanseToxicityEffect extends BaseCraftingEffect {
  kind: 'cleanseToxicity';
  amount: Scaling;
}

interface CreateBuffEffect extends BaseCraftingEffect {
  kind: 'createBuff';
  buff: CraftingBuff;
  stacks: Scaling;
}

interface ConsumeBuffEffect extends BaseCraftingEffect {
  kind: 'consumeBuff';
  buff: CraftingBuff;
  stacks: Scaling;
}

interface ModifyBuffGroupEffect extends BaseCraftingEffect {
  kind: 'modifyBuffGroup';
  group: string;
  amount: Scaling;
  /** Defaults to 'all'. 'random' picks a single matching buff uniformly. */
  mode?: 'all' | 'highest' | 'lowest' | 'random';
}

export interface CraftingRecipeStats {
  completion: number;
  perfection: number;
  stability: number;
  conditionType: RecipeConditionEffect;
  harmonyType: RecipeHarmonyType;
}

export type CraftingTechniqueMastery =
  | ControlMastery
  | IntensityMastery
  | CritChanceTechniqueMastery
  | CritMultiplierTechniqueMastery
  | EffectTechniqueMastery
  | UpgradeCraftingTechniqueMastery
  | PoolCostMastery
  | StabilityCostMastery
  | SuccessChanceMastery;

interface BaseCraftingTechniqueMastery {
  condition?: CraftingTechniqueCondition;

  tooltip?: Translatable;

  rarity?: Rarity;
}

interface ControlMastery extends BaseCraftingTechniqueMastery {
  kind: 'control';
  percentage: number;
}

interface IntensityMastery extends BaseCraftingTechniqueMastery {
  kind: 'intensity';
  percentage: number;
}

interface CritChanceTechniqueMastery extends BaseCraftingTechniqueMastery {
  kind: 'critchance';
  percentage: number;
}

interface CritMultiplierTechniqueMastery extends BaseCraftingTechniqueMastery {
  kind: 'critmultiplier';
  percentage: number;
}

interface EffectTechniqueMastery extends BaseCraftingTechniqueMastery {
  kind: 'effect';
  effects: CraftingTechniqueEffect[];
}

export interface PoolCostMastery extends BaseCraftingTechniqueMastery {
  kind: 'poolcost';
  change: number;
}

export interface StabilityCostMastery extends BaseCraftingTechniqueMastery {
  kind: 'stabilitycost';
  change: number;
}

export interface SuccessChanceMastery extends BaseCraftingTechniqueMastery {
  kind: 'successchance';
  change: number;
}

export interface UpgradeCraftingTechniqueMastery extends BaseCraftingTechniqueMastery {
  kind: 'upgrade';
  tooltip: Translatable;
  upgradeKey: string;
  change: number;
  shouldMultiply?: boolean;
}

export type CraftingTechniqueMasteryRarityMap = {
  [key in Rarity]: CraftingTechniqueMastery | undefined;
} & {
  rarity: Rarity;
  /** Optional flag/expression string evaluated when rolling the mastery pool. If
   *  it evaluates falsy this mastery is excluded from the rollable pool. The
   *  player's realm index is available as `realm` (e.g. `realm >= 6`). */
  condition?: string;
};
export type CraftingTechniqueMasteryKindMap = {
  [key in CraftingTechniqueEffectKind]: {
    [key: string]: CraftingTechniqueMasteryRarityMap;
  };
};
export type CraftingTechniqueMasteryPool = Omit<
  { [key in Realm]: CraftingTechniqueMasteryKindMap },
  'mundane'
>;
export type CraftingTechniqueMasteryBonusPool = Omit<
  { [key in Realm]: Partial<CraftingTechniqueMasteryKindMap> },
  'mundane'
>;

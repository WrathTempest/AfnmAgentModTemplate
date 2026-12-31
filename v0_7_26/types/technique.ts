import type { Translatable } from './translatable';
import type { TechniqueVfx } from './vfx';
import type { TechniqueEffectKind } from './techniqueEffectKind';
import type {
  Buff,
  ChildBuff,
  ChildTooltip,
  RepairRule,
  TechniqueEffectCondition,
  TooltipFragments,
} from './buff';
import type { DamageType } from './DamageType';
import type { TechniqueElement } from './element';
import type { Rarity } from './rarity';
import type { Realm } from './realm';
import type { PhysicalStatistic, SocialStatistic, CombatStatistic, Scaling } from './stat';

export const techniquePriorities = [
  '',
  'Support',
  'Defensive',
  'Utility',
  'Aggressive',
  'Offensive',
] as const;

export type TechniquePriority = (typeof techniquePriorities)[number];

export interface KnownTechniqueMastery {
  name: string;
  tier: Rarity;
}

export interface KnownTechnique {
  name: string;
  mastery?: KnownTechniqueMastery[];
  enhancement?: number;
}

export const stanceRestriction = ['opener', 'finisher'] as const;
export type StanceRestriction = (typeof stanceRestriction)[number];
export const stanceRestrictionToName: Record<StanceRestriction, string> = {
  opener: 'Opener',
  finisher: 'Finisher',
};

export interface Technique {
  /** Runtime record preventing tooltips from applying equipment upgrades twice. */
  appliedAttunements?: string[];
  name: string;
  /** Optional presentation override. Omit to inherit the VFX mapping hierarchy, use [] to disable. */
  vfx?: TechniqueVfx[];
  /** Cosmetic prominence only. Never participates in stance ordering or combat resolution. */
  vfxPriority?: 'featured' | 'signature';
  /** Animate the consumed member of this buff group charging into the recipient. */
  vfxSacrificeGroup?: string;
  /** Presentation of actual buff outputs invoked by this technique's trigger effects. */
  triggeredVfx?: TechniqueVfx[];
  /** Presentation-only source resources for autonomous effects such as a buff's own releases. */
  vfxResources?: string[];
  displayName?: Translatable;
  icon: string;
  toxicityCost?: number;
  costs?: {
    buff: Buff;
    amount: number;
    upgradeKey?: string;
  }[];
  dropletCost?: number;
  requirements?: {
    buff: Buff;
    amount: number;
    mode?: 'more' | 'less' | 'equal';
    upgradeKey?: string;
    /** Suppress the requirement's auxiliary buff tooltip when this expression is true. */
    hideAuxTooltip?: string;
  }[];
  itemCosts?: {
    itemName: string;
    amount: number;
  }[];
  type: 'origin' | TechniqueElement | TechniqueElement[];
  noneType?: string;
  /** CSS background override for neutral techniques (mirrors `Buff.colour`). */
  colour?: string;
  maxInstances?: number;
  stanceRestriction?: StanceRestriction;
  tooltip?: string;
  additionalTooltip?: string;
  tooltipFragments?: TooltipFragments;
  childTooltips?: ChildTooltip[];
  childBuffs?: ChildBuff[];
  effects: TechniqueEffect[];
  triggeredEffects?: {
    trigger: string;
    effects: TechniqueEffect[];
  }[];

  realm?: Realm;
  disableCrystalDrop?: boolean;

  mastery?: TechniqueMastery[];
  masteryKindPools?: TechniqueEffectKind[];
  upgradeMasteries?: { [key: string]: TechniqueMasteryRarityMap };

  enhancement?: number;

  /** Runtime-only stance position flags used by opener/finisher boosts. */
  isFirstInStance?: boolean;
  isLastInStance?: boolean;

  i?: number;
}

export type TechniqueEffect =
  | BuffSelfTechniqueEffect
  | ConsumeSelfTechniqueEffect
  | BuffTargetTechniqueEffect
  | ConsumeTargetTechniqueEffect
  | DamageTechniqueEffect
  | BarrierTechniqueEffect
  | HealTechniqueEffect
  | GiveTemporaryHealthTechniqueEffect
  | DamageSelfTechniqueEffect
  | ConvertSelfTechniqueEffect
  | ConvertDefenseTechniqueEffect
  | MergeSelfTechniqueEffect
  | RestoreDropletsTechniqueEffect
  | CleanseToxicityTechniqueEffect
  | ModifyBuffGroupEffect
  | TriggerEffect
  | RepairTechniqueEffect
  | PermanentStatChangeTechniqueEffect;

interface ConvertDefenseTechniqueEffect extends BaseTechniqueEffect {
  kind: 'convertDefense';
  source: 'barrier' | 'temphp';
  fraction: Scaling;
  max: Scaling;
}

interface BaseTechniqueEffect {
  kind: TechniqueEffectKind;
  /** Overrides VFX for this effect alone, including a containing technique's override. */
  vfx?: TechniqueVfx[];
  condition?: TechniqueEffectCondition;
  triggerKey?: string;
  isAdditionalTooltip?: boolean;
  cantUpgrade?: boolean;
  statChanges?: Partial<{ [key in CombatStatistic]: Scaling }>;
  /** Expose the stack-weighted sum of a source buff group's state to this effect. */
  buffStateSum?: { group: string; stateKey: string; variable: string };
  /**
   * Optional expression evaluated against the technique tooltip's variable
   * scope. When truthy, the auxiliary tooltips that this effect would
   * normally surface are suppressed:
   *  - barrier effects: the "Barrier" mechanic aux tooltip
   *  - temporaryHealth effects: the "Temporary Health" mechanic aux tooltip
   *  - effects that reference a buff (buffSelf/buffTarget/consumeSelf/
   *    consumeTarget/convertSelf/mergeSelf): the referenced buff's
   *    auxiliary tooltip
   * Mirror of the same property on BaseBuff (issue #8943).
   */
  hideAuxTooltip?: string;
}

export type EffectTargeting = 'self' | 'party' | 'all';

interface BuffSelfTechniqueEffect extends BaseTechniqueEffect {
  kind: 'buffSelf';
  buff: Buff;
  amount: Scaling;
  /** Apply stacks directly without triggers, amplifiers, or buff interception. */
  instant?: boolean;
  hits?: Scaling;
  // Number of separate buff instances to create, each with `amount` stacks.
  // Only meaningful for buffs with allowMultipleInstances; defaults to 1.
  instances?: Scaling;
  hideBuff?: boolean;
  targeting?: EffectTargeting;
  // Seeds the created buff's internal state, each value evaluated in this
  // effect's context at application time (e.g. { stored: { eqn: 'absorbed' } }).
  initialState?: Record<string, Scaling>;
  /** Consume this group before creation, summing each state value per consumed stack. */
  consumeGroup?: {
    group: string;
    stateKeys: string[];
    /** Also add one per consumed stack to this state key. */
    countKey: string;
    /** Extra count per distinct consumed buff name. */
    bonusPerDistinctIngredient?: number;
  };
}

interface ConsumeSelfTechniqueEffect extends BaseTechniqueEffect {
  kind: 'consumeSelf';
  buff: Buff;
  amount: Scaling;
  /** Consume stacks directly without firing consumption triggers. */
  instant?: boolean;
  hideBuff?: boolean;
  targeting?: EffectTargeting;
}

interface ConvertSelfTechniqueEffect extends BaseTechniqueEffect {
  kind: 'convertSelf';
  source: Buff;
  target: Buff;
  amount: Scaling;
}

interface MergeSelfTechniqueEffect extends BaseTechniqueEffect {
  kind: 'mergeSelf';
  source: Buff;
  sourceStacks: Scaling;
  target: Buff;
  targetStacks: Scaling;
}

interface BuffTargetTechniqueEffect extends BaseTechniqueEffect {
  kind: 'buffTarget';
  buff: Buff;
  amount: Scaling;
  hits?: Scaling;
  hideBuff?: boolean;
  // Seeds the created buff's internal state, each value evaluated in this
  // effect's context at application time (e.g. { stored: { eqn: 'absorbed' } }).
  initialState?: Record<string, Scaling>;
}

interface ConsumeTargetTechniqueEffect extends BaseTechniqueEffect {
  kind: 'consumeTarget';
  buff: Buff;
  amount: Scaling;
  hideBuff?: boolean;
}

export interface DamageTechniqueEffect extends BaseTechniqueEffect {
  kind: 'damage';
  amount: Scaling;
  hits?: Scaling;
  damageType?: DamageType;
  /** Omit amount.additiveEqn from the displayed amount while retaining it in combat. */
  excludeAdditiveScalingFromTooltip?: boolean;
}

interface DamageSelfTechniqueEffect extends BaseTechniqueEffect {
  kind: 'damageSelf';
  amount: Scaling;
  damageType?: DamageType;
}

interface BarrierTechniqueEffect extends BaseTechniqueEffect {
  kind: 'barrier';
  amount: Scaling;
  hits?: Scaling;
  targeting?: EffectTargeting;
}

interface HealTechniqueEffect extends BaseTechniqueEffect {
  kind: 'heal';
  amount: Scaling;
  hits?: Scaling;
  targeting?: EffectTargeting;
}

interface GiveTemporaryHealthTechniqueEffect extends BaseTechniqueEffect {
  kind: 'temporaryHealth';
  amount: Scaling;
  hits?: Scaling;
  targeting?: EffectTargeting;
}

interface RestoreDropletsTechniqueEffect extends BaseTechniqueEffect {
  kind: 'restoreDroplets';
  amount: Scaling;
  /** Shared with buff restoration: total droplets this entity may recover per combat. */
  perCombatLimit?: number;
}

interface CleanseToxicityTechniqueEffect extends BaseTechniqueEffect {
  kind: 'cleanseToxicity';
  amount: Scaling;
}

interface ModifyBuffGroupEffect extends BaseTechniqueEffect {
  kind: 'modifyBuffGroup';
  onTarget?: boolean;
  group: string;
  amount: Scaling;
  /** Defaults to 'all'. 'random' picks a single matching buff uniformly. */
  mode?: 'all' | 'highest' | 'lowest' | 'lowestHealth' | 'random';
}

interface TriggerEffect extends BaseTechniqueEffect {
  kind: 'trigger';
  triggerKey: string;
  amount: Scaling;
  triggerTooltip?: string;
  // Named values evaluated in this effect's context and passed to the triggered
  // effects, where they can be referenced by name in eqns.
  context?: Record<string, Scaling>;
}

interface RepairTechniqueEffect extends BaseTechniqueEffect {
  kind: 'repair';
  amount: Scaling;
  /** Matches buffs by name, buffType, or flag (same matching as modifyBuffGroup) */
  group: string;
  /** Which matching buff(s) to repair: 'all', 'lowestHealth', or 'highestHealth' */
  rule: RepairRule;
  targeting?: EffectTargeting;
}

export interface PermanentStatChangeTechniqueEffect extends BaseTechniqueEffect {
  kind: 'permanentStatChange';
  stat: PhysicalStatistic | SocialStatistic;
  amount: Scaling;
}

export type TechniqueMastery =
  | PowerTechniqueMastery
  | EffectTechniqueMastery
  | CritChanceTechniqueMastery
  | CritMultiplierTechniqueMastery
  | UpgradeTechniqueMastery
  | OverwriteEffectsTechniqueMastery;

interface BaseTechniqueMastery {
  condition?: TechniqueEffectCondition;

  tooltip?: Translatable;

  rarity?: Rarity;
}

interface PowerTechniqueMastery extends BaseTechniqueMastery {
  kind: 'power';
  percentage: number;
}

interface CritChanceTechniqueMastery extends BaseTechniqueMastery {
  kind: 'critchance';
  percentage: number;
}

interface CritMultiplierTechniqueMastery extends BaseTechniqueMastery {
  kind: 'critmultiplier';
  percentage: number;
}

interface EffectTechniqueMastery extends BaseTechniqueMastery {
  kind: 'effect';
  effects: TechniqueEffect[];
}

export interface UpgradeTechniqueMastery extends BaseTechniqueMastery {
  kind: 'upgrade';
  tooltip: Translatable;
  upgradeKey: string;
  change: number;
  shouldMultiply?: boolean;
}

export interface OverwriteEffectsTechniqueMastery extends BaseTechniqueMastery {
  kind: 'overwriteEffects';
  tooltip: Translatable;
  newEffects: TechniqueEffect[];
}

export type TechniqueMasteryRarityMap = {
  [key in Rarity]: TechniqueMastery | undefined;
} & {
  rarity: Rarity;
  /** Optional flag/expression string evaluated when rolling the mastery pool. If
   *  it evaluates falsy this mastery is excluded from the rollable pool. The
   *  player's realm index is available as `realm` (e.g. `realm >= 6`). */
  condition?: string;
};
export type TechniqueMasteryKindMap = Omit<
  {
    [key in TechniqueEffectKind]: { [key: string]: TechniqueMasteryRarityMap };
  },
  'consumeTarget' | 'damageSelf' | 'permanentStatChange' | 'convertDefense'
>;
export type TechniqueMasteryPool = Omit<{ [key in Realm]: TechniqueMasteryKindMap }, 'mundane'>;
export type TechniqueMasteryBonusPool = Omit<
  { [key in Realm]: Partial<TechniqueMasteryKindMap> },
  'mundane'
>;

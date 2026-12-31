import type { BattleCreation } from './battle';
import type { RealTechniqueElement } from './element';
import type { Scaling } from './stat';
import type { Translatable } from './translatable';
import type { TechniqueVfx, VfxIdentity } from './vfx';
import type { DamageType } from './DamageType';

export type BattleSchool = RealTechniqueElement | 'enlightenment' | 'illusion' | 'fate';
export type BattleArtType = 'martial' | 'special' | 'utility' | 'finisher' | 'lifesaving';
/** Protector covers healing, Barrier and damage prevention. */
export type BattleRole = 'striker' | 'protector' | 'controller' | 'enhancer' | 'summoner';
export type BattleDamageType = 'normal' | DamageType;
/** Allies exclude the caster. selfOrAlly allows either the caster or an ally. */
export type BattleTarget =
  | 'enemy'
  | 'ally'
  | 'selfOrAlly'
  | 'self'
  | 'owned'
  | 'linked'
  | 'source'
  | 'guarded'
  | 'reflected'
  | 'attacker'
  | 'victim';
export type BattleRange = 'touch' | 'close' | 'far';
export type BattleTargetMetric =
  | 'health'
  | 'healthPercent'
  | 'maxHealth'
  | 'missingHealth'
  | 'missingHealthPercent'
  | 'barrier'
  | 'barrierPercent'
  | 'maxBarrier'
  | 'missingBarrier'
  | 'missingBarrierPercent'
  | 'power'
  | 'martialOutput'
  | 'enemyDistance'
  | 'actionSpeed'
  | 'finisherQi'
  | 'finisherQiPercent'
  | 'resources'
  | 'basePower'
  | 'positiveTimedBuffStacks'
  | 'movementSpeed'
  | { resource: string };

export type BattleTargetSelection =
  | 'closest'
  | 'furthest'
  | 'random'
  | 'backline'
  | 'frontline'
  | 'preparing'
  | 'marked'
  | { lowest: BattleTargetMetric; highest?: never }
  | { highest: BattleTargetMetric; lowest?: never };

interface BaseBattleTargetGroup {
  target: BattleTarget;
  creation?: BattleCreation;
  family?: string;
  familyLabel?: Translatable;
  school?: BattleSchool | 'none';
  condition?: BattleArtCondition;
  /** Release from the selected owned creation. */
  origin?: 'selectedSummon' | { owned: string };
  withinField?: string;
  excludeSelected?: boolean;
  ignoreRange?: boolean;
}

export interface BattleSelfTargetGroup extends BaseBattleTargetGroup {
  target: 'self';
  type?: 'individual';
}

export interface BattleIndividualTargetGroup extends BaseBattleTargetGroup {
  target: Exclude<BattleTarget, 'self'>;
  type?: 'individual';
  range: BattleRange;
  count: number;
  selection?: BattleTargetSelection;
}

export interface BattleAllTargetGroup extends BaseBattleTargetGroup {
  target: 'enemy' | 'ally' | 'selfOrAlly' | 'owned';
  type: 'all';
}

interface BaseBattleAreaTargetGroup extends BaseBattleTargetGroup {
  target: 'enemy' | 'ally' | 'selfOrAlly' | 'owned';
  range: BattleRange;
  center: 'self' | 'target' | 'source';
}

export interface BattleCircleTargetGroup extends BaseBattleAreaTargetGroup {
  type: 'circle';
}

export interface BattleConeTargetGroup extends BaseBattleAreaTargetGroup {
  type: 'cone';
  /** Full opening angle in degrees. */
  angle: number;
}

export interface BattleLineTargetGroup extends BaseBattleAreaTargetGroup {
  type: 'line';
  width: BattleRange;
}

export type BattleTargetGroup =
  | BattleSelfTargetGroup
  | BattleIndividualTargetGroup
  | BattleAllTargetGroup
  | BattleCircleTargetGroup
  | BattleConeTargetGroup
  | BattleLineTargetGroup;

export type BattleArtTargetting = BattleTargetGroup & {
  /** self is always available and cannot be redefined. */
  named?: Record<string, BattleTargetGroup> & { self?: never };
};

/** Field areas are always centered on the field itself. */
export type BattleFieldTargetGroup =
  | BattleSelfTargetGroup
  | Omit<BattleCircleTargetGroup, 'center' | 'origin'>
  | Omit<BattleConeTargetGroup, 'center' | 'origin'>
  | Omit<BattleLineTargetGroup, 'center' | 'origin'>;

export type BattleFieldTargetting = BattleFieldTargetGroup & {
  named?: Record<string, BattleFieldTargetGroup> & { self?: never };
};

export type BattleStat =
  | 'maxhp'
  | 'maxbarrier'
  | 'power'
  | 'damageBoost'
  | 'healingBoost'
  | 'vulnerability'
  | 'weakness'
  | 'damageReduction'
  | 'actionSpeed'
  | 'movementSpeed'
  | 'martialResourceGain';
// These multipliers are separate from damage-type conversion and protection.

/** Custom event keys follow the same convention as technique and buff triggers. */
export interface BattleTriggeredEffects {
  trigger: string;
  condition?: BattleArtCondition;
  /** Fire once per this many matching events, preserving progress on reapplication. */
  every?: number;
  cooldown?: number;
  /** Use each inscription writer's captured attributes and stack contribution. */
  source?: 'applier';
  vfx?: TechniqueVfx[];
  effects: BattleArtEffect[];
}

export interface BattleBuff {
  // Identity and presentation
  name: string;
  displayName?: Translatable;
  icon: string;
  school?: BattleSchool | 'none';
  /** Optional override for the generated effect description. */
  tooltip?: Translatable;
  statsTooltip?: Translatable;

  // Stacks and lifetime
  /** Accumulate stacks on reapplication. Otherwise refresh one instance per caster. */
  canStack: boolean;
  /** Keep one timed instance on a recipient, even when different casters reapply it. */
  unique?: boolean;
  maxStacks?: Scaling;
  /** Lifetime after application or reapplication. Omit to persist until battle end. */
  duration?: Scaling;

  // Passive stat changes
  stats?: Partial<Record<BattleStat, Scaling>>;
  /** Passive bonuses to the holder's creations in this family, while the holder is alive. */
  ownedStats?: {
    family: string;
    label: Translatable;
    stats: Partial<Record<BattleStat, Scaling>>;
  };

  // Effects and their shared targets
  targetting?: BattleArtTargetting;
  intervalEffects?: {
    interval: number;
    /** Resolve once, then remove this timed buff. */
    once?: boolean;
    /** Resolve each contributor's share using its applying caster and captured attributes. */
    source?: 'applier';
    /** Local presentation for applier-owned ticks, instead of replaying the original Special. */
    vfx?: TechniqueVfx[];
    origin?: 'owned';
    condition?: BattleArtCondition;
    effects: BattleArtEffect[];
  }[];
  triggeredEffects?: BattleTriggeredEffects[];

  /** Permanent spell carried by the bearer, with orbiting glyphs. */
  inscription?: { path: 'offensive' | 'protective' | 'empowering'; icon: string };

  // Initial state for effects
  additionalVariables?: Record<string, number>;
}

export type BattleArtCondition =
  | {
      kind: 'resource';
      resource: string;
      amount: number;
      target?: BattleTarget;
      mode?: 'more' | 'less' | 'equal';
    }
  | { kind: 'condition'; condition: string; count?: number };

export interface BattleArt {
  name: string;
  displayName?: Translatable;
  icon: string;
  /** Optional override for the generated effect description. */
  tooltip?: Translatable;
  /** Player progression flag required before this art can be learned or equipped. */
  unlockFlag?: string;

  type: BattleArtType;
  school: BattleSchool | 'none';
  role: BattleRole;

  targetting: BattleArtTargetting;
  tracking?: 'unit' | 'location' | 'reacquire';

  /** Time before the art releases its effects, in seconds. */
  castTime: number;
  cooldown: number;

  requirements?: { resource: string; amount: number; target?: BattleTarget }[];
  condition?: BattleArtCondition;

  costs?: { resource: string; amount: Scaling; target?: BattleTarget }[];
  barrierCost?: Scaling;

  trigger?: string;
  oncePerBattle?: boolean;
  /** Preserve this fraction of baseline Health on the once-only lethal rescue. */
  lifesavingFloor?: number;

  /** The condition and release are paired. Explicit allied effects can also supply Qi. */
  finisher?: {
    requiredQi: number;
  };

  effects: BattleArtEffect[];
  triggeredEffects?: BattleTriggeredEffects[];

  vfx?: TechniqueVfx[];
}

export type BattleArtEffect =
  | BattleGrantResourceEffect
  | BattleSequenceEffect
  | BattleDamageEffect
  | BattleDamageSelfEffect
  | BattleHealEffect
  | BattleBarrierEffect
  | BattleTransferBarrierEffect
  | BattleTransferHealthEffect
  | BattleCopyBuffEffect
  | BattleEqualizeHealthEffect
  | BattleDetonateBuffEffect
  | BattleFinisherQiEffect
  | BattleMartialResourceEffect
  | BattleCreateBuffEffect
  | BattleConsumeBuffEffect
  | BattleConvertResourceEffect
  | BattleStunEffect
  | BattleMoveEffect
  | BattleSummonEffect
  | BattleConsumeSummonEffect
  | BattleUpgradeSummonEffect
  | BattleCommandEffect
  | BattleMarkTargetEffect
  | BattleFieldEffect
  | BattleTriggerEffect
  | BattleSetStateEffect
  | BattleInterceptEffect
  | BattleAmplifyEffect
  | BattleDodgeEffect
  | BattleCleanseEffect
  | BattleRemoveStatusEffect;

interface BaseBattleArtEffect {
  tooltip?: Translatable;

  /** Omit for the root group. self is built in. Other names select targetting.named. */
  targetting?: string;
  /** Per-recipient lifetime budget within a field. */
  maxPerRecipient?: Scaling;
  shareAmount?: boolean;
  /** Fraction of normal Finisher Qi from damage or buff application. */
  chargeFraction?: Scaling;

  /** Delay before releasing this effect, after the art finishes casting. */
  delay?: number;
  /** Time from this effect's release to impact. Defaults to zero. */
  travelTime?: number;
  cooldown?: number;
  recipientCooldown?: number;
  resourceCost?: { resource: string; amount: Scaling };
  /** Follow-up effects use the same selected recipient. */
  onSuccess?: BattleArtEffect[];
  requireUseful?: boolean;

  condition?: BattleArtCondition;

  /** Optional Barrier payments commit only with a useful, affordable effect. */
  barrierCost?: Scaling;
}

interface BattleDamageEffect extends BaseBattleArtEffect {
  kind: 'damage';

  amount: Scaling;
  damageType?: BattleDamageType;

  hits?: Scaling;
  interval?: number;
  /** Jump around the previous victim. Reacquire tracking permits revisiting earlier targets. */
  chain?: {
    targetting: string;
    jumps: Scaling;
    /** Fraction of the previous hit's damage retained by each jump. */
    damageMultiplier: number;
    interval: number;
  };
  /** Resolve once after the last hit of this release. */
  finalEffects?: BattleArtEffect[];

  /** Explicit pipeline controls, also usable by periodic damage authored on a resource. */
  bypassBarrier?: boolean;
  bypassDamageReduction?: boolean;
}

interface BattleDamageSelfEffect extends BaseBattleArtEffect {
  kind: 'damageSelf';
  /** Self damage always applies to the acting unit, like technique effects. */
  targetting?: never;
  amount: Scaling;
  damageType?: BattleDamageType;
}

interface BattleHealEffect extends BaseBattleArtEffect {
  kind: 'heal';
  amount: Scaling;
  /** Convert healing beyond missing Health into Barrier, up to the recipient's capacity. */
  overhealBarrier?: boolean;
}

interface BattleCommandEffect extends BaseBattleArtEffect {
  kind: 'command';
}

interface BattleBarrierEffect extends BaseBattleArtEffect {
  kind: 'barrier';
  amount: Scaling;
}

interface BattleTransferBarrierEffect extends BaseBattleArtEffect {
  kind: 'transferBarrier';
  /** Maximum Barrier drained from each enemy. No Health damage or new Barrier is created. */
  amount: Scaling;
  /** Named allied recipient group. Actual transfers are limited by available capacity. */
  to: string;
}

interface BattleEqualizeHealthEffect extends BaseBattleArtEffect {
  kind: 'equalizeHealth';
  /** Other living enemies sharing the selected enemy's current Health. */
  with: string;
}

interface BattleTransferHealthEffect extends BaseBattleArtEffect {
  kind: 'transferHealth';
  amount: Scaling;
  /** Friendly recipients. Transfer only until donor and recipient Health percentages match. */
  to: string;
}

interface BattleCopyBuffEffect extends BaseBattleArtEffect {
  kind: 'copyBuff';
  buff: BattleBuff;
  /** Source group, or the art's primary target when omitted. Preserve the source's stacks. */
  from?: string;
}

interface BattleDetonateBuffEffect extends BaseBattleArtEffect {
  kind: 'detonateBuff';
  buff: string;
  /** Damage per stack consumed from each recipient. */
  amount: Scaling;
  baseDamage: Scaling;
}

interface BattleFinisherQiEffect extends BaseBattleArtEffect {
  kind: 'finisherQi';
  amount: Scaling;
  transfer?: boolean;
}

interface BattleCreateBuffEffect extends BaseBattleArtEffect {
  kind: 'createBuff';
  buff: BattleBuff;
  amount: Scaling;
  initialState?: Record<string, Scaling>;
  linked?: boolean;
}

interface BattleMartialResourceEffect extends BaseBattleArtEffect {
  kind: 'martialResource';
  mode?: 'drain';
  amount: Scaling;
}

interface BattleConsumeBuffEffect extends BaseBattleArtEffect {
  kind: 'consumeBuff';
  recordAs?: string;
  /** Imported buff.name, or self for the buff running these effects. */
  buff: string;
  amount: Scaling;
}

interface BattleConvertResourceEffect extends BaseBattleArtEffect {
  kind: 'convertResource';

  source: string;
  resource: string;

  amount: Scaling;
  output: Scaling;
}

interface BattleStunEffect extends BaseBattleArtEffect {
  kind: 'stun';
  /** Pauses casting, recovery and movement for this duration, then resumes the action. */
  duration: Scaling;
}

interface BattleMoveEffect extends BaseBattleArtEffect {
  kind: 'move';
  mode: 'jumpToEnemy' | 'flank' | 'retreat' | 'dash' | 'pull' | 'knockback' | 'shiftField';
  field?: string;
  amount: Scaling;
}

interface BattleSummonEffect extends BaseBattleArtEffect {
  kind: 'summon';

  unit: BattleCreation;
  amount: Scaling;

  duration?: Scaling;
  endsOnSourceDefeat?: boolean;

  maxActive: number;
  /** Delay after this creation's defeat before the owner can replace it. */
  rebuildDelay?: number;
  ignoreRebuild?: boolean;
}

interface BattleUpgradeSummonEffect extends BaseBattleArtEffect {
  kind: 'upgradeSummon';
  /** Permanent changes to the selected owned creations' base attributes. */
  stats: Partial<Record<'power' | 'maxhp' | 'maxbarrier' | 'speed', Scaling>>;
}

interface BattleConsumeSummonEffect extends BaseBattleArtEffect {
  kind: 'consumeSummon';
  /** Commit only when at least this many selected owned creations survive. */
  minimum: number;
  /** Resolve once from each consumed creation's position before it is removed. */
  effects?: BattleArtEffect[];
  /** Replace the whole selected group with one creation at their shared position. */
  replacement?: {
    unit: BattleCreation;
    maxActive: number;
    endsOnSourceDefeat?: boolean;
  };
}

interface BattleMarkTargetEffect extends BaseBattleArtEffect {
  kind: 'markTarget';
}

interface BattleFieldEffect extends Omit<BaseBattleArtEffect, 'targetting'> {
  kind: 'field';
  /** Optional animated appearance, separate from the field's targeting and effects. */
  vfx?: VfxIdentity;
  /** Player-facing name used by the field's auxiliary tooltip. */
  name?: string;
  /** Recipients inside the field, selected afresh on every tick. */
  targetting: BattleFieldTargetting;
  /** Where to place the field. Omit to use the art's root targets. */
  placement?: string;

  duration?: Scaling;
  interval: number;
  identity?: string;
  growth?: { radiusPerSecond: number };
  tracking?: {
    target: BattleTarget;
    selection: BattleTargetSelection;
    speed: number;
  };

  followsCaster?: boolean;
  endsOnSourceDefeat?: boolean;

  effects: BattleArtEffect[];
  /** Read the caster's current attributes and resources on every tick. */
  evaluateEachTick?: boolean;

  maxActive: number;
}

interface BattleTriggerEffect extends BaseBattleArtEffect {
  kind: 'trigger';
  trigger: string;
  context?: Record<string, Scaling>;
}

interface BattleSetStateEffect extends BaseBattleArtEffect {
  kind: 'setState';

  key: string;
  /** Omit resource and status to write unit state. */
  resource?: string;
  status?: string;

  value: Scaling;
  mode?: 'set' | 'add';
}

interface BattleInterceptEffect extends BaseBattleArtEffect {
  kind: 'intercept';

  /** Percentage (0..100) of incoming damage redirected, bounded by the interceptor's Health. */
  percent: Scaling;

  interceptor: 'caster' | 'owned' | 'selected';
  /** Selected interceptor group, or the art's primary target when omitted. */
  interceptorTargetting?: string;
  interceptorSelection?: BattleTargetSelection;
  interceptorFamily?: string;
  /** The interceptor must be alive and within this reach of the protected target. */
  guardRange?: BattleRange;

  /** Omit to maintain protection while the interceptor remains alive and in reach. */
  duration?: Scaling;
  budget?: Scaling;
  follow?: boolean;
}

interface BattleAmplifyEffect extends BaseBattleArtEffect {
  kind: 'amplify';

  amount: Scaling;
  budget: Scaling;

  uses: Scaling;
  duration: Scaling;
}

interface BattleDodgeEffect extends BaseBattleArtEffect {
  kind: 'dodge';
  duration: Scaling;
  hits?: Scaling;
}

interface BattleCleanseEffect extends BaseBattleArtEffect {
  kind: 'cleanse';
  /** Removes opposing-side buff stacks. Cleanses allies and strips beneficial buffs from enemies. */
  amount: Scaling;
  mode?: 'beneficialTimed';
}

export interface BattleGrantResourceEffect extends BaseBattleArtEffect {
  kind: 'grantResource';
  resource: string;
  amount: Scaling;
  normalizePower?: boolean;
  limit?: { perSecond: Scaling; burst: Scaling };
  sharedLimit?: { perSecond: number; burst: number };
  queue?: { duration?: number; capacity: Scaling; range?: BattleRange };
}

interface BattleSequenceEffect extends BaseBattleArtEffect {
  kind: 'sequence';
  asCaster?: boolean;
  effects: BattleArtEffect[];
}

interface BattleRemoveStatusEffect extends BaseBattleArtEffect {
  kind: 'removeStatus';
  status: string;
}

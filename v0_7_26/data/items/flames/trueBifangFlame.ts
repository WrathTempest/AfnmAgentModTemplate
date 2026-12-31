import { CraftingBuff, CraftingBuffEffect } from '../../../types/craftingBuff';
import { FlameItem } from '../../../types/item';

import icon from '../../../assets/item/flame/bifangFlame.png';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

const BIFANG_DESCRIPTION =
  'A crafting flame harvested from the very core of the Bifang Crane corpse. A living flame able to burn with the intensity of the sun. Given a voracious appetite for materials, this flame would consume all if left unchecked.';

/** Qi Control gained per True Blaze, as a fraction of the crafter's own Control. */
const CONTROL_PER_BLAZE = 0.03;

/**
 * Perfection paid per True Blaze, as a fraction of the crafter's Control. The
 * flame raises Control off the same counter, so this compounds: doubling True
 * Blaze more than doubles the payout. That is the intended runaway, and this
 * coefficient is the knob for how hard it runs.
 */
const PERFECTION_PER_BLAZE = 0.02;

/**
 * True Blaze: the largest share of a recipe any single completion effect has
 * filled this craft, in whole percent. One True Blaze per 1%.
 *
 * `completionGained` fires once per completion EFFECT, and the score is that one
 * effect's, so nothing is tallied across the effects of an action or across
 * actions. The percentage comes from the trigger's `percentGained` rather than
 * from dividing the raw amount by `maxcompletion`: thresholds inflate 1.3x per
 * crossing, so the same flat completion is worth a fraction of a percent late in
 * a craft, and pricing it against the first threshold scored a twelfth-threshold
 * action at more than twenty times its real share.
 */
const trackBlaze: CraftingBuffEffect[] = [
  {
    kind: 'setState',
    key: 'blaze',
    mode: 'set',
    value: {
      value: 1,
      stat: undefined,
      eqn: 'max(blaze, floor(percentGained))',
    },
  },
];

/** The perfection payout, priced off Control so it tracks the crafter's realm. */
const blazePerfection: CraftingBuffEffect = {
  kind: 'perfection',
  amount: { value: PERFECTION_PER_BLAZE, stat: 'control', scaling: 'blaze' },
};

/** What each tier adds on top of the one below it. */
interface BifangTier {
  name: string;
  /** From V: fusion actions cash True Blaze in for perfection. */
  fusionPayout?: boolean;
  /** From VI: every action cashes in, not just fusion. */
  everyActionPayout?: boolean;
}

const makeBuff = (tier: BifangTier): CraftingBuff => {
  const buff: CraftingBuff = {
    name: tier.name,
    icon,
    // The strength lives in True Blaze, not in stacks, so it never stacks.
    canStack: false,
    stats: {
      control: {
        value: CONTROL_PER_BLAZE,
        stat: 'control',
        scaling: 'blaze',
      },
    },
    statsTooltip: 'Qi Control: {control} per <name>True Blaze</name>.',
    tooltip:
      'Remembers the largest percentage of the recipe you have completed with a single effect, storing <num>1</num> <name>True Blaze</name> per <num>1%</num>.',
    stateTooltip: '<num>{blaze}</num> <name>True Blaze</name>.',
    initialState: { blaze: '0' },
    effects: [],
    triggeredEffects: [{ trigger: 'completionGained', effects: trackBlaze }],
    stacks: 1,
    displayLocation: 'none',
  };

  if (tier.everyActionPayout) {
    buff.effects = [blazePerfection];
    buff.tooltip += `<br/>On each action, gain {perfection.amount} perfection per <name>True Blaze</name>.`;
  } else if (tier.fusionPayout) {
    buff.onFusion = [blazePerfection];
    buff.tooltip += `<br/>On each fusion action, gain {fusion.perfection.amount} perfection per <name>True Blaze</name>.`;
  }

  return buff;
};

export const trueBifangFlameFitful: FlameItem = {
  kind: 'flame',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Early',
    {
      pool: 0.2,
      control: 0.2,
      intensity: 0.2,
    },
    'flame',
  ),
  name: 'True Bifang Flame (Fitful)',
  description:
    'A crafting flame harvested from the very core of the Bifang Crane corpse. A living flame able to burn with the intensity of the sun. However, this particular specimen is fitful and difficult to control.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  valueTier: 0,
};

export const trueBifangFlameSteady: FlameItem = {
  kind: 'flame',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Middle',
    {
      pool: 0.5,
      control: 0.23,
      intensity: 0.23,
    },
    'flame',
  ),
  name: 'True Bifang Flame (Steady)',
  description:
    'A crafting flame harvested from the very core of the Bifang Crane corpse. A living flame able to burn with the intensity of the sun. Its blaze has been strengthened by a variety of materials.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
  valueTier: 0,
};

export const trueBifangFlameRaging: FlameItem = {
  kind: 'flame',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: 0.8,
      control: 0.26,
      intensity: 0.26,
    },
    'flame',
  ),
  name: 'True Bifang Flame (Raging)',
  description:
    'A crafting flame harvested from the very core of the Bifang Crane corpse. A living flame able to burn with the intensity of the sun. Fed almost to bursting, this flame is difficult to control.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 0,
};

export const trueBifangFlameConsuming: FlameItem = {
  kind: 'flame',
  buffs: [
    {
      buff: makeBuff({ name: 'True Bifang Flame (Consuming)' }),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: 1.1,
      control: 0.3,
      intensity: 0.3,
    },
    'flame',
  ),
  name: 'True Bifang Flame (Consuming)',
  description: BIFANG_DESCRIPTION,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  valueTier: 0,
};

export const trueBifangFlameV: FlameItem = {
  kind: 'flame',
  buffs: [
    {
      buff: makeBuff({ name: 'True Bifang Flame (V)', fusionPayout: true }),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 1.1,
      control: 0.3,
      intensity: 0.3,
    },
    'flame',
  ),
  name: 'True Bifang Flame (V)',
  description: BIFANG_DESCRIPTION,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  valueTier: 0,
  upgradedFrom: trueBifangFlameConsuming,
};

export const trueBifangFlameVI: FlameItem = {
  kind: 'flame',
  buffs: [
    {
      buff: makeBuff({ name: 'True Bifang Flame (VI)', everyActionPayout: true }),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    {
      pool: 1.1,
      control: 0.3,
      intensity: 0.3,
    },
    'flame',
  ),
  name: 'True Bifang Flame (VI)',
  description: BIFANG_DESCRIPTION,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  valueTier: 0,
  upgradedFrom: trueBifangFlameV,
};

export const trueBifangFlames = [
  trueBifangFlameFitful,
  trueBifangFlameSteady,
  trueBifangFlameRaging,
  trueBifangFlameConsuming,
  trueBifangFlameV,
  trueBifangFlameVI,
];

import type { PhysicalStatDefinition } from '../../types/physicalStatDefinition';
import type { ForgedStatPath, ForgedStatDefinition } from '../../types/forgeThreshold';
import musclesIcon from '../../assets/ui/physicalStats/muscles.svg';
import explosiveMusclesIcon from '../../assets/ui/physicalStats/explosiveMuscles.svg';
import unyieldingMusclesIcon from '../../assets/ui/physicalStats/unyieldingMuscles.svg';
import { Buff, CraftingBuff } from '../../types';
import {
  CombatBuffThresholdEffects,
  CraftingBuffThresholdEffects,
} from '../../types/forgeThreshold';
import { tr } from '../../util/translation';
import type { Scaling } from '../../types/stat';

const tierNames = {
  initial: 'Primordial Muscles',
  minor: 'Titan Muscles',
  major: 'Sovereign Muscles',
};

export const musclesBaseScaling = 3;
export const musclesScalingPerThreshold = 1;
export const musclesInitialStacks = 10;
export const musclesRampSteps = 20;

export const minorMusclesCombatEffects: ForgedStatPath['combatMinor'] = {
  stat: 'power',
  increment: {
    value: 0.1,
    stat: 'power',
  },
};

const majorMusclesCombatBuff = (threshold: number): Buff => {
  const powerPerRound = musclesBaseScaling + (threshold - 1) * musclesScalingPerThreshold;
  return {
    forgingTooltip: tr(
      'Gain <num>+{initialPower}%</num> <name>Power</name> initially and <num>+{powerPerRound}%</num> each round, up to <num>{maximumPower}%</num> after <num>{rounds}</num> rounds.',
      {
        initialPower: powerPerRound * musclesInitialStacks,
        powerPerRound,
        maximumPower: powerPerRound * (musclesInitialStacks + musclesRampSteps),
        rounds: musclesRampSteps,
      },
    ),
    name: tierNames.initial,
    displayName: tierNames.major,
    icon: musclesIcon,
    canStack: true,
    maxStacks: musclesInitialStacks + musclesRampSteps,
    stats: {
      power: {
        value: powerPerRound / 100,
        stat: 'power',
        scaling: 'stacks',
      },
    },
    onRoundEffects: [
      {
        kind: 'add',
        amount: {
          value: 1,
          stat: undefined,
        },
      },
    ],
    stacks: musclesInitialStacks,
  };
};

export const majorMusclesCombatBuffs = (threshold: number): CombatBuffThresholdEffects => {
  return { buff: majorMusclesCombatBuff(threshold) };
};

export const minorMusclesCraftingEffects: ForgedStatPath['craftingMinor'] = {
  stat: 'intensity',
  increment: {
    value: 0.15,
    stat: 'intensity',
  },
};

const majorMusclesCraftingBuff = (threshold: number): CraftingBuff => {
  const completionPerAction = musclesBaseScaling + (threshold - 1) * musclesScalingPerThreshold;
  return {
    forgingTooltip: tr(
      'Gain <num>+{initialBoost}%</num> <name>Completion</name> initially and <num>+{perAction}%</num> after each fusion action, up to <num>{maximumBoost}%</num> after <num>{actions}</num> fusion actions.',
      {
        initialBoost: completionPerAction * musclesInitialStacks,
        perAction: completionPerAction,
        maximumBoost: completionPerAction * (musclesInitialStacks + musclesRampSteps),
        actions: musclesRampSteps,
      },
    ),
    name: tierNames.initial,
    displayName: tierNames.major,
    icon: musclesIcon,
    canStack: true,
    maxStacks: musclesInitialStacks + musclesRampSteps,
    stats: {
      completionBoost: {
        value: completionPerAction,
        stat: undefined,
        scaling: 'stacks',
      },
    },
    effects: [],
    onFusion: [
      {
        kind: 'addStack',
        stacks: {
          value: 1,
          stat: undefined,
        },
      },
    ],
    stacks: musclesInitialStacks,
    displayLocation: 'none',
  };
};

export const majorMusclesCraftingBuffs = (threshold: number): CraftingBuffThresholdEffects => {
  return { buff: majorMusclesCraftingBuff(threshold) };
};

const muscleAmplification = (tier: number) => {
  const initial = 110 + 10 * (tier - 1);
  const increment = (5 + (tier - 1)) / 2;
  const maximum = 250 + 30 * (tier - 1);
  const steps = Math.ceil((maximum - initial) / increment);
  const multiplier: Scaling = {
    value: 0.01,
    stat: undefined,
    eqn: `min(${maximum}, ${initial} + ${increment} * growth)`,
  };
  return {
    initial: initial / 100,
    increment: increment / 100,
    maximum: maximum / 100,
    steps,
    multiplier,
  };
};

const specialistCombatMajor = (tier: number, sustaining: boolean): Partial<Buff> => {
  const { multiplier, steps, ...values } = muscleAmplification(tier);
  return {
    internalState: { growth: 0 },
    techniqueAmplifierEffects: [
      {
        appliesTo: sustaining ? ['heal', 'barrier', 'tempHealth'] : ['damage'],
        amplifier: multiplier,
      },
    ],
    onRoundEffects: [
      {
        kind: 'setState',
        key: 'growth',
        mode: 'set',
        value: { value: 1, stat: undefined, eqn: `min(${steps}, growth + 1)` },
      },
    ],
    tooltip: tr(
      sustaining
        ? 'Multiply healing, barrier and temporary health effects by <num>{initial}</num>. Increase the multiplier by <num>{increment}</num> at the end of each round, up to <num>{maximum}</num>.'
        : 'Multiply damage effects by <num>{initial}</num>. Increase the multiplier by <num>{increment}</num> at the end of each round, up to <num>{maximum}</num>.',
      values,
    ),
  };
};

const specialistCraftingMajor = (tier: number, sustaining: boolean): Partial<CraftingBuff> => {
  const { multiplier, steps, ...values } = muscleAmplification(tier);
  const growth: CraftingBuff['effects'] = [
    {
      kind: 'setState',
      key: 'growth',
      mode: 'set',
      value: { value: 1, stat: undefined, eqn: `min(${steps}, growth + 1)` },
    },
  ];
  return {
    internalState: { growth: 0 },
    craftingEffectInterceptors: [
      {
        scope: 'resource',
        appliesTo: sustaining ? ['pool', 'stability'] : ['completion'],
        trigger: { kind: 'condition', condition: 'amount > 0' },
        modifier: { kind: 'multiply', value: multiplier },
      },
    ],
    ...(sustaining ? { onSupport: growth, onStabilize: growth } : { onFusion: growth }),
    tooltip: tr(
      sustaining
        ? 'Multiply Qi and stability restoration by <num>{initial}</num>. Increase the multiplier by <num>{increment}</num> after each support or stabilization action, up to <num>{maximum}</num>.'
        : 'Multiply Completion effects by <num>{initial}</num>. Increase the multiplier by <num>{increment}</num> after each fusion action, up to <num>{maximum}</num>.',
      values,
    ),
  };
};

// Each choice owns its presentation, minor rewards, and tier-scaled major effects.
export const musclesPaths: ForgedStatPath[] = [
  {
    name: 'Absolute Muscles',
    displayName: 'Absolute Muscles',
    tierNames: { initial: 'Imperial Muscles', minor: 'August Muscles', major: 'Absolute Muscles' },
    icon: musclesIcon,
    compareWithBase: true,
    combatMinor: {
      stat: 'power',
      increment: {
        value: 0.15,
        stat: 'power',
      },
    },
    craftingMinor: {
      stat: 'intensity',
      increment: {
        value: 0.25,
        stat: 'intensity',
      },
    },
    combat: (threshold) => ({
      ...majorMusclesCombatBuff(threshold + 2),
    }),
    crafting: (threshold) => ({
      ...majorMusclesCraftingBuff(threshold + 2),
    }),
  },
  {
    name: 'Apocalyptic Muscles',
    displayName: 'Apocalyptic Muscles',
    tierNames: {
      initial: 'Tyrant Muscles',
      minor: 'Desolate Muscles',
      major: 'Apocalyptic Muscles',
    },
    icon: explosiveMusclesIcon,
    combatMinor: { stat: 'damageBoost', increment: { value: 15, stat: undefined } },
    craftingMinor: { stat: 'completionBoost', increment: { value: 15, stat: undefined } },
    combat: (tier) => specialistCombatMajor(tier, false),
    crafting: (tier) => specialistCraftingMajor(tier, false),
  },
  {
    name: 'Numinous Muscles',
    displayName: 'Numinous Muscles',
    tierNames: {
      initial: 'Hallowed Muscles',
      minor: 'Sanctified Muscles',
      major: 'Numinous Muscles',
    },
    icon: unyieldingMusclesIcon,
    combatMinor: {
      stat: 'healingBoost',
      increment: { value: 20, stat: undefined },
      additional: [
        { stat: 'barrierBoost', increment: { value: 20, stat: undefined } },
        { stat: 'temphpBoost', increment: { value: 20, stat: undefined } },
        { stat: 'damageBoost', increment: { value: -10, stat: undefined }, maxTiers: 9 },
      ],
    },
    craftingMinor: {
      stat: 'qiBoost',
      increment: { value: 20, stat: undefined },
      additional: [
        { stat: 'stabilityBoost', increment: { value: 20, stat: undefined } },
        { stat: 'completionBoost', increment: { value: -10, stat: undefined }, maxTiers: 9 },
      ],
    },
    combat: (tier) => specialistCombatMajor(tier, true),
    crafting: (tier) => specialistCraftingMajor(tier, true),
  },
];

export const musclesForging: ForgedStatDefinition = {
  thresholds: { minor: { at: 15, interval: 10 }, major: { at: 20, interval: 10 } },
  scaling: {
    power: { percentPerPoint: 11.5 },
    intensity: { percentPerPoint: 11.5 },
  },
  majorIncrement: tr(
    '+{initialBoost}% Starting Power / Completion, +{stepBoost}% per Round / Fusion Action and +{maximumBoost}% Maximum Power / Completion',
    {
      initialBoost: musclesScalingPerThreshold * musclesInitialStacks,
      stepBoost: musclesScalingPerThreshold,
      maximumBoost: musclesScalingPerThreshold * (musclesInitialStacks + musclesRampSteps),
    },
  ),
  base: {
    tierNames,
    name: tierNames.initial,
    displayName: tierNames.major,
    icon: musclesIcon,
    combatMinor: minorMusclesCombatEffects,
    craftingMinor: minorMusclesCraftingEffects,
    combat: (tier) => majorMusclesCombatBuffs(tier).buff,
    crafting: (tier) => majorMusclesCraftingBuffs(tier).buff,
  },
  paths: Object.fromEntries(musclesPaths.map((path) => [path.name, path])),
};

export const muscles: PhysicalStatDefinition = {
  scaling: {
    power: {
      base: 1000,
      label: tr('Power', {}, 'combatStat'),
      scalingMode: 'percentOfBase',
      percentPerPoint: 10,
    },
    intensity: {
      base: 10,
      label: tr('Qi Intensity', {}, 'craftingStat'),
      scalingMode: 'percentOfBase',
      percentPerPoint: 10,
    },
  },
  forging: musclesForging,
};

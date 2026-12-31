import { formationCoreFlag } from '../items/combatConsumables/formationParts/formationFlag';
import type { PhysicalStatDefinition } from '../../types/physicalStatDefinition';
import type { ForgedStatPath, ForgedStatDefinition } from '../../types/forgeThreshold';
import insightIcon from '../../assets/ui/physicalStats/insight.svg';
import measuredInsightIcon from '../../assets/ui/physicalStats/measuredInsight.svg';
import purifyingInsightIcon from '../../assets/ui/physicalStats/purifyingInsight.svg';
import { Buff, CraftingBuff } from '../../types';
import {
  CombatBuffThresholdEffects,
  CraftingBuffThresholdEffects,
} from '../../types/forgeThreshold';
import { tr } from '../../util/translation';

const tierNames = {
  initial: 'Astral Insight',
  minor: 'Prophetic Insight',
  major: 'Omniscient Insight',
};

export const insightPillDurationPerThreshold = 2;
export const empoweredinsightPillDurationPerThreshold = 3;

export const minorInsightCombatEffects: ForgedStatPath['combatMinor'] = {
  stat: 'itemEffectiveness',
  increment: {
    value: 15,
    stat: undefined,
  },
};

const majorInsightCombatBuff: Buff = {
  forgingTooltip: tr(
    'Gain <num>+1</num> <name>Items Per Round</name> for the first <num>{duration}</num> rounds.',
    { duration: insightPillDurationPerThreshold },
  ),
  name: tierNames.initial,
  displayName: tierNames.major,
  icon: insightIcon,
  canStack: true,
  stats: {
    pillsPerRound: {
      value: 1,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const majorInsightCombatBuffs = (threshold: number): CombatBuffThresholdEffects => {
  return {
    buff: {
      ...majorInsightCombatBuff,
      forgingTooltip: tr(
        'Gain <num>+1</num> <name>Items Per Round</name> for the first <num>{duration}</num> rounds.',
        { duration: threshold * insightPillDurationPerThreshold },
      ),
      stacks: threshold * insightPillDurationPerThreshold,
    },
  };
};

export const minorInsightCraftingEffects: ForgedStatPath['craftingMinor'] = {
  stat: 'itemEffectiveness',
  increment: {
    value: 15,
    stat: undefined,
  },
};

const majorInsightCraftingBuff: CraftingBuff = {
  forgingTooltip: tr(
    'Gain <num>+1</num> <name>Pills Per Action</name> for the first <num>{duration}</num> actions.',
    { duration: insightPillDurationPerThreshold },
  ),
  name: tierNames.initial,
  displayName: tierNames.major,
  icon: insightIcon,
  canStack: true,
  stats: {
    pillsPerRound: {
      value: 1,
      stat: undefined,
    },
  },
  effects: [
    {
      kind: 'addStack',
      stacks: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

export const majorInsightCraftingBuffs = (threshold: number): CraftingBuffThresholdEffects => {
  return {
    buff: {
      ...majorInsightCraftingBuff,
      forgingTooltip: tr(
        'Gain <num>+1</num> <name>Pills Per Action</name> for the first <num>{duration}</num> actions.',
        { duration: threshold * insightPillDurationPerThreshold },
      ),
      stacks: threshold * insightPillDurationPerThreshold,
    },
  };
};

// Each choice owns its presentation, minor rewards, and tier-scaled major effects.
export const digestionPaths: ForgedStatPath[] = [
  {
    name: 'Absolute Insight',
    displayName: 'Absolute Insight',
    tierNames: {
      initial: 'Truthseeing Insight',
      minor: 'Allseeing Insight',
      major: 'Absolute Insight',
    },
    icon: insightIcon,
    compareWithBase: true,
    combatMinor: {
      stat: 'itemEffectiveness',
      increment: {
        value: 20,
        stat: undefined,
      },
    },
    craftingMinor: {
      stat: 'itemEffectiveness',
      increment: {
        value: 20,
        stat: undefined,
      },
    },
    combat: (threshold) => ({
      ...majorInsightCombatBuff,
      forgingTooltip: tr(
        'Gain <num>+1</num> <name>Items Per Round</name> for the first <num>{duration}</num> rounds.',
        { duration: threshold * empoweredinsightPillDurationPerThreshold },
      ),
      stacks: threshold * empoweredinsightPillDurationPerThreshold,
    }),
    crafting: (threshold) => ({
      ...majorInsightCraftingBuff,
      forgingTooltip: tr(
        'Gain <num>+1</num> <name>Pills Per Action</name> for the first <num>{duration}</num> actions.',
        { duration: threshold * empoweredinsightPillDurationPerThreshold },
      ),
      stacks: threshold * empoweredinsightPillDurationPerThreshold,
    }),
  },
  {
    name: 'Quintessential Insight',
    displayName: 'Quintessential Insight',
    tierNames: {
      initial: 'Alchemical Insight',
      minor: 'Transmuting Insight',
      major: 'Quintessential Insight',
    },
    icon: measuredInsightIcon,
    combatMinor: {
      stat: 'itemEffectiveness',
      increment: { value: 10, stat: undefined },
      additional: [{ stat: 'pillReplication', increment: { value: 1, stat: undefined } }],
    },
    craftingMinor: {
      stat: 'itemEffectiveness',
      increment: { value: 10, stat: undefined },
      additional: [{ stat: 'pillReplication', increment: { value: 1, stat: undefined } }],
    },
    combat: (tier) => ({
      techniqueAmplifierEffects: [
        {
          appliesTo: ['damage', 'heal', 'barrier', 'tempHealth'],
          includeUnscaledDamage: true,
          amplifier: { value: 1, stat: undefined, additiveEqn: `${0.03 * tier} * unique_Pill` },
        },
      ],
      tooltip: tr(
        'Damage, healing, barrier and temporary health effects are <num>{boost}%</num> more effective per unique active pill buff.',
        { boost: 3 * tier },
      ),
    }),
    crafting: (tier) => ({
      craftingEffectInterceptors: [
        {
          scope: 'resource',
          appliesTo: ['completion', 'perfection', 'stability', 'pool'],
          trigger: { kind: 'condition', condition: 'amount > 0' },
          modifier: {
            kind: 'multiply',
            value: { value: 1, stat: undefined, additiveEqn: `${0.03 * tier} * unique_Pill` },
          },
        },
      ],
      tooltip: tr(
        'Completion, perfection, stability restoration and Qi restoration effects are <num>{boost}%</num> more effective per unique active pill buff.',
        { boost: 3 * tier },
      ),
    }),
  },
  {
    name: 'Heavenbinding Insight',
    displayName: 'Heavenbinding Insight',
    tierNames: {
      initial: 'Runic Insight',
      minor: 'Law Weaving Insight',
      major: 'Heavenbinding Insight',
    },
    icon: purifyingInsightIcon,
    combatMinor: {
      stat: 'itemEffectiveness',
      increment: { value: 10, stat: undefined },
      additional: [{ stat: 'formationPartRecovery', increment: { value: 1, stat: undefined } }],
    },
    craftingMinor: {
      stat: 'itemEffectiveness',
      increment: { value: 10, stat: undefined },
      additional: [{ stat: 'production', increment: { value: 25, stat: undefined } }],
    },
    combat: (tier) => {
      const tooltip = tr(
        'At the end of each round, activate your <name>Formation</name> [[{activations} | 1 : once | <num>{activations}</num> times]].',
        { activations: tier },
      );
      return {
        forgingTooltip: tooltip,
        tooltip,
        onRoundEffects: [
          {
            kind: 'trigger',
            triggerKey: formationCoreFlag,
            amount: { value: tier, stat: undefined },
          },
        ],
      };
    },
    crafting: (tier) => ({
      stats: {
        cauldronBoost: { value: 20 * tier, stat: undefined },
        flameBoost: { value: 20 * tier, stat: undefined },
      },
    }),
  },
];

export const digestionForging: ForgedStatDefinition = {
  thresholds: { minor: { at: 15, interval: 10 }, major: { at: 20, interval: 10 } },
  scaling: {
    resistance: { percentPerPoint: 6.5 },
    itemEffectiveness: { percentPerPoint: 6.5 },
  },
  majorIncrement: tr('+{duration} Combat Rounds / Crafting Actions', {
    duration: insightPillDurationPerThreshold,
  }),
  base: {
    tierNames,
    name: tierNames.initial,
    displayName: tierNames.major,
    icon: insightIcon,
    combatMinor: minorInsightCombatEffects,
    craftingMinor: minorInsightCraftingEffects,
    combat: (tier) => majorInsightCombatBuffs(tier).buff,
    crafting: (tier) => majorInsightCraftingBuffs(tier).buff,
  },
  paths: Object.fromEntries(digestionPaths.map((path) => [path.name, path])),
};

export const insight: PhysicalStatDefinition = {
  scaling: {
    resistance: {
      base: 0,
      label: tr('Toxicity Resistance', {}, 'combatStat'),
      scalingMode: 'percentagePoints',
      percentPerPoint: 5,
    },
    itemEffectiveness: {
      base: 0,
      label: tr('Item Effectiveness', {}, 'combatStat'),
      scalingMode: 'percentagePoints',
      percentPerPoint: 5,
    },
  },
  forging: digestionForging,
};

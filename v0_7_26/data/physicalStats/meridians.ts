import type { PhysicalStatDefinition } from '../../types/physicalStatDefinition';
import type { ForgedStatPath, ForgedStatDefinition } from '../../types/forgeThreshold';
import { tr } from '../../util/translation';
import meridiansIcon from '../../assets/ui/physicalStats/meridians.svg';
import resonantMeridiansIcon from '../../assets/ui/physicalStats/resonantMeridians.svg';
import restoringMeridiansIcon from '../../assets/ui/physicalStats/restoringMeridians.svg';
import { Buff, CraftingBuff } from '../../types';
import {
  CombatBuffThresholdEffects,
  CraftingBuffThresholdEffects,
} from '../../types/forgeThreshold';

const tierNames = {
  initial: 'Phoenix Meridians',
  minor: 'Solar Meridians',
  major: 'Eclipse Meridians',
};

export const meridiansPowerPerThreshold = 8;
export const meridiansCraftingActionsPerThreshold = 5;

const maxBarrierBars = 9;
const cappedBarrierRatio = `min(${maxBarrierBars}, barrier / maxbarrier)`;
const meridiansBarrierFill = `maxbarrier > 0 ? ${cappedBarrierRatio} : 0`;
const meridiansBarrierTooltip = (bonus: number) =>
  tr(
    'Gain <num>{bonus}%</num> <name>Power</name> and <name>Artefact Power</name> per <num>100%</num> barrier fill, up to <num>{cap}%</num> barrier fill.',
    { bonus, cap: maxBarrierBars * 100 },
  );

export const minorMeridiansCombatEffects: ForgedStatPath['combatMinor'] = {
  stat: 'artefactpower',
  increment: {
    value: 0.25,
    stat: 'artefactpower',
  },
};

const majorMeridiansCombatBuff = (threshold: number): Buff => {
  const tooltip = meridiansBarrierTooltip(meridiansPowerPerThreshold * threshold);
  return {
    forgingTooltip: tooltip,
    name: tierNames.initial,
    displayName: tierNames.major,
    icon: meridiansIcon,
    canStack: false,
    stats: {
      power: {
        value: (meridiansPowerPerThreshold * threshold) / 100,
        stat: 'power',
        eqn: meridiansBarrierFill,
      },
      artefactpower: {
        value: (meridiansPowerPerThreshold * threshold) / 100,
        stat: 'artefactpower',
        eqn: meridiansBarrierFill,
      },
    },
    statsTooltip: tooltip,
    stacks: 1,
  };
};

export const majorMeridiansCombatBuffs = (threshold: number): CombatBuffThresholdEffects => {
  return {
    buff: majorMeridiansCombatBuff(threshold),
  };
};

export const minorMeridiansCraftingEffects: ForgedStatPath['craftingMinor'] = {
  stat: 'control',
  increment: {
    value: 0.25,
    stat: 'control',
  },
};

const majorMeridiansCraftingBuff: CraftingBuff = {
  forgingTooltip: tr(
    '<num>+100%</num> increased <name>Perfection</name> for the first <num>{actions}</num> refinement actions.',
    { actions: meridiansCraftingActionsPerThreshold },
  ),
  name: tierNames.initial,
  displayName: tierNames.major,
  icon: meridiansIcon,
  canStack: true,
  stats: {
    perfectionBoost: {
      value: 100,
      stat: undefined,
    },
  },
  statsTooltip: 'Increase incoming <name>Perfection</name> by <num>100%</num>',
  effects: [],
  onRefine: [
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

export const majorMeridiansCraftingBuffs = (threshold: number): CraftingBuffThresholdEffects => {
  return {
    buff: {
      ...majorMeridiansCraftingBuff,
      forgingTooltip: tr(
        '<num>+100%</num> increased <name>Perfection</name> for the first <num>{actions}</num> refinement actions.',
        { actions: threshold * meridiansCraftingActionsPerThreshold },
      ),
      stacks: threshold * meridiansCraftingActionsPerThreshold,
    },
  };
};

const genesisPowerPercentPerBar = 12;
const genesisIncreasePercent = 10;
const genesisBarrierFill = `maxbarrier > 0 ? ${cappedBarrierRatio} * (100 + ${genesisIncreasePercent} * ${cappedBarrierRatio}) / 100 : 0`;

// Each choice owns its presentation, minor rewards, and tier-scaled major effects.
export const meridiansPaths: ForgedStatPath[] = [
  {
    name: 'Genesis Meridians',
    displayName: 'Genesis Meridians',
    tierNames: {
      initial: 'Stellar Meridians',
      minor: 'Supernova Meridians',
      major: 'Genesis Meridians',
    },
    icon: meridiansIcon,
    compareWithBase: true,
    combatMinor: { stat: 'artefactpower', increment: { value: 0.35, stat: 'artefactpower' } },
    craftingMinor: { stat: 'control', increment: { value: 0.35, stat: 'control' } },
    combat: (tier) => ({
      stats: {
        power: {
          value: (genesisPowerPercentPerBar * tier) / 100,
          stat: 'power',
          eqn: genesisBarrierFill,
        },
        artefactpower: {
          value: (genesisPowerPercentPerBar * tier) / 100,
          stat: 'artefactpower',
          eqn: genesisBarrierFill,
        },
      },
      statsTooltip: tr(
        'Gain <num>{bonus}%</num> <name>Power</name> and <name>Artefact Power</name> per <num>100%</num> your barrier is filled, up to <num>{cap}%</num>.<br>Increased by <num>{increase}%</num> per <num>100%</num> your barrier is filled.',
        {
          bonus: genesisPowerPercentPerBar * tier,
          cap: maxBarrierBars * 100,
          increase: genesisIncreasePercent,
        },
      ),
    }),
    crafting: (tier) => ({
      ...majorMeridiansCraftingBuff,
      stats: { perfectionBoost: { value: 150, stat: undefined } },
      stacks: 5 * tier,
      forgingTooltip: tr(
        'Gain <num>{bonus}%</num> <name>Perfection Boost</name> for the first <num>{actions}</num> refinement actions.',
        { bonus: 150, actions: 5 * tier },
      ),
      statsTooltip: tr('Gain <num>{bonus}%</num> <name>Perfection Boost</name>.', { bonus: 150 }),
    }),
  },
  {
    name: 'Cataclysmic Meridians',
    displayName: 'Cataclysmic Meridians',
    tierNames: {
      initial: 'Resonant Meridians',
      minor: 'Thunderous Meridians',
      major: 'Cataclysmic Meridians',
    },
    icon: resonantMeridiansIcon,
    combatMinor: { stat: 'artefactCritChance', increment: { value: 10, stat: undefined } },
    craftingMinor: { stat: 'refinementCritChance', increment: { value: 10, stat: undefined } },
    combat: (tier) => ({
      internalState: { momentum: 0 },
      stats: { artefactpower: { value: 0.05 * tier, stat: 'artefactpower', eqn: 'momentum' } },
      triggeredBuffEffects: [
        {
          trigger: 'damageDealt',
          effects: [
            {
              kind: 'setState',
              key: 'momentum',
              mode: 'add',
              value: { value: 1, stat: undefined },
              condition: { kind: 'condition', condition: 'isArtefact > 0' },
            },
          ],
        },
      ],
      onRoundEffects: [
        {
          kind: 'setState',
          key: 'momentum',
          mode: 'set',
          value: { value: 0.5, stat: undefined, eqn: 'momentum' },
        },
      ],
      tooltip: tr(
        'Each damaging artefact hit grants <num>{bonus}%</num> <name>Artefact Power</name>. Halve the accumulated bonus at the end of each round.',
        { bonus: 5 * tier },
      ),
    }),
    crafting: (tier) => ({
      internalState: { momentum: 0 },
      stats: { control: { value: 0.1 * tier, stat: 'control', eqn: 'momentum' } },
      triggeredEffects: [
        {
          trigger: 'actionResolved',
          effects: [
            {
              kind: 'setState',
              key: 'momentum',
              mode: 'set',
              value: {
                value: 1,
                stat: undefined,
                eqn: 'isRefinement ? momentum + succeeded : momentum / 2',
              },
            },
          ],
        },
      ],
      tooltip: tr(
        'After each successful refinement, gain <num>{bonus}%</num> <name>Qi Control</name>. Halve the accumulated bonus after each non-refinement action.',
        { bonus: 10 * tier },
      ),
    }),
  },
  {
    name: 'Ambrosial Meridians',
    displayName: 'Ambrosial Meridians',
    tierNames: {
      initial: 'Lifeblood Meridians',
      minor: 'Vitalheart Meridians',
      major: 'Ambrosial Meridians',
    },
    icon: restoringMeridiansIcon,
    combatMinor: { stat: 'temphpBoost', increment: { value: 5, stat: undefined } },
    craftingMinor: { stat: 'stabilityBoost', increment: { value: 5, stat: undefined } },
    combat: (tier) => ({
      techniqueAmplifierEffects: [
        {
          appliesTo: ['barrier'],
          amplifier: { value: 0.5, stat: undefined },
        },
      ],
      triggeredBuffEffects: [
        {
          trigger: 'barrierGained',
          effects: [
            {
              kind: 'temporaryHealth',
              amount: { value: 0.2 * tier, stat: undefined, eqn: 'barrierAmount' },
            },
          ],
        },
      ],
      tooltip: tr(
        'Halve all barrier gain. Gain temporary health equal to <num>{conversion}%</num> of the original barrier amount.',
        { conversion: 20 * tier },
      ),
    }),
    crafting: (tier) => ({
      craftingEffectInterceptors: [
        {
          scope: 'resource',
          appliesTo: ['pool'],
          trigger: { kind: 'condition', condition: 'amount > 0' },
          modifier: { kind: 'multiply', value: 0.5 },
          effects: [
            {
              kind: 'stability',
              amount: {
                value: 0.1 * tier,
                stat: undefined,
                eqn: 'originalAmount * (1 + qiBoost / 100)',
              },
            },
          ],
        },
      ],
      tooltip: tr(
        'Halve all Qi restoration. Restore stability equal to <num>{conversion}%</num> of the original Qi restoration.',
        { conversion: 10 * tier },
      ),
    }),
  },
];

export const meridiansForging: ForgedStatDefinition = {
  thresholds: { minor: { at: 15, interval: 10 }, major: { at: 20, interval: 10 } },
  scaling: {
    artefactpower: { percentPerPoint: 12.5 },
    control: { percentPerPoint: 12.5 },
    startBarrier: { percentPerPoint: 4 },
  },
  majorIncrement: tr(
    '+{powerPercent}% Power and Artefact Power per 100% Barrier (up to {cap}% Barrier) and +{actions} Refinement Actions',
    {
      powerPercent: meridiansPowerPerThreshold,
      cap: maxBarrierBars * 100,
      actions: meridiansCraftingActionsPerThreshold,
    },
  ),
  base: {
    tierNames,
    name: tierNames.initial,
    displayName: tierNames.major,
    icon: meridiansIcon,
    combatMinor: minorMeridiansCombatEffects,
    craftingMinor: minorMeridiansCraftingEffects,
    combat: (tier) => majorMeridiansCombatBuffs(tier).buff,
    crafting: (tier) => majorMeridiansCraftingBuffs(tier).buff,
  },
  paths: Object.fromEntries(meridiansPaths.map((path) => [path.name, path])),
};

export const meridians: PhysicalStatDefinition = {
  scaling: {
    artefactpower: {
      base: 1000,
      label: tr('Artefact Power', {}, 'combatStat'),
      scalingMode: 'percentOfBase',
      percentPerPoint: 10,
    },
    control: {
      base: 10,
      label: tr('Qi Control', {}, 'craftingStat'),
      scalingMode: 'percentOfBase',
      percentPerPoint: 10,
    },
    startBarrier: {
      base: 30,
      label: tr('Barrier On Combat Start'),
      scalingMode: 'percentagePoints',
      percentPerPoint: 3,
    },
  },
  forging: meridiansForging,
};

import type { PhysicalStatDefinition } from '../../types/physicalStatDefinition';
import type { ForgedStatPath, ForgedStatDefinition } from '../../types/forgeThreshold';
import { tr } from '../../util/translation';
import dantianIcon from '../../assets/ui/physicalStats/dantian.svg';
import flowingDantianIcon from '../../assets/ui/physicalStats/flowingDantian.svg';
import condensedDantianIcon from '../../assets/ui/physicalStats/condensedDantian.svg';
import { Buff, CraftingBuff } from '../../types';
import {
  CombatBuffThresholdEffects,
  CraftingBuffThresholdEffects,
} from '../../types/forgeThreshold';

const tierNames = { initial: 'Void Dantian', minor: 'Abyssal Dantian', major: 'Oblivion Dantian' };

export const dantianRecoveryThreshold = 25;
export const dantianPoolRecovery = 0.02;
export const dantianCostReductionPerThreshold = 5;
export const dantianRecoveryActions = 10;
const infiniteDantianPoolRecovery = 0.25;
const singularityDamageBoostCapPerThreshold = 100;

export const minorDantianCombatEffects: ForgedStatPath['combatMinor'] = {
  stat: 'barrierDegenReduction',
  increment: {
    value: 3,
    stat: undefined,
  },
};

const majorDantianCombatBuff: Buff = {
  forgingTooltip: tr(
    'Store your starting <name>Barrier</name> and all barrier gained. When your barrier breaks, restore the stored amount and clear it (<num>1</num> time).',
  ),
  name: tierNames.initial,
  displayName: tierNames.major,
  icon: dantianIcon,
  canStack: true,
  stats: undefined,
  stacks: 1,
  initialState: {
    barrierStored: '0',
  },
  tooltip:
    'Store your starting <name>Barrier</name> and all barrier gained. When your barrier breaks, restore the stored amount, clear it, and lose <num>1</num> stack.',
  stateTooltip: 'Stored Barrier: <num>{barrierStored}</num>',
  onCombatStartEffects: [
    {
      kind: 'setState',
      key: 'barrierStored',
      value: { value: 1, stat: 'barrier' },
      mode: 'set',
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: `barrierGained`,
      effects: [
        {
          kind: 'setState',
          key: 'barrierStored',
          value: { value: 1, stat: undefined, eqn: `barrierAmount` },
          mode: 'add',
        },
      ],
    },
    {
      trigger: `barrierBroken`,
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 1,
            stat: undefined,
            eqn: 'barrierStored',
          },
        },
        {
          kind: 'setState',
          key: 'barrierStored',
          value: { value: 0, stat: undefined },
          mode: 'set',
        },
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

export const majorDantianCombatBuffs = (threshold: number): CombatBuffThresholdEffects => {
  return {
    buff: {
      ...majorDantianCombatBuff,
      forgingTooltip: tr(
        'Store <num>{stored}%</num> of both your starting <name>Barrier</name> and subsequent barrier gains. When your barrier breaks, restore the stored amount and clear it (<num>{uses}</num> [[{uses} | 1 : time | times]]).',
        { stored: 100, uses: threshold },
      ),
      stacks: threshold,
    },
  };
};

export const minorDantianCraftingEffects: ForgedStatPath['craftingMinor'] = {
  stat: 'maxpool',
  increment: {
    value: 0.25,
    stat: 'maxpool',
  },
};

const majorDantianCraftingBuff = (threshold: number): CraftingBuff => {
  return {
    name: tierNames.initial,
    displayName: tierNames.major,
    icon: dantianIcon,
    canStack: false,
    stats: undefined,
    tooltip: tr(
      'Once your <name>Qi Pool</name> falls below <num>{poolThreshold}%</num>, restore <num>{poolRecovery}%</num> of your maximum Qi Pool each action and gain <num>{actions}</num> stacks of {createBuff.buff}. Then remove this buff.',
      {
        poolThreshold: dantianRecoveryThreshold,
        poolRecovery: dantianPoolRecovery * 100,
        actions: dantianRecoveryActions,
      },
    ),
    effects: [
      {
        kind: 'createBuff',
        condition: {
          kind: 'pool',
          percentage: dantianRecoveryThreshold,
          mode: 'less',
        },
        buff: {
          name: 'dantianRecovery',
          displayName: tierNames.major,
          icon: dantianIcon,
          canStack: true,
          stats: {
            qiCostReduction: {
              value: dantianCostReductionPerThreshold * threshold,
              stat: undefined,
            },
          },
          effects: [
            {
              kind: 'pool',
              amount: {
                value: dantianPoolRecovery,
                stat: 'maxpool',
              },
            },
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
        },
        stacks: {
          value: dantianRecoveryActions,
          stat: undefined,
        },
      },
      {
        kind: 'negate',
        condition: {
          kind: 'pool',
          percentage: dantianRecoveryThreshold,
          mode: 'less',
        },
      },
    ],
    stacks: 1,
    displayLocation: 'none',
  };
};

export const majorDantianCraftingBuffs = (threshold: number): CraftingBuffThresholdEffects => {
  return { buff: majorDantianCraftingBuff(threshold) };
};

// Each choice owns its presentation, minor rewards, and tier-scaled major effects.
export const dantianPaths: ForgedStatPath[] = [
  {
    name: 'Infinite Dantian',
    displayName: 'Infinite Dantian',
    tierNames: {
      initial: 'Fathomless Dantian',
      minor: 'Boundless Dantian',
      major: 'Infinite Dantian',
    },
    icon: dantianIcon,
    compareWithBase: true,
    combatMinor: {
      stat: 'barrierDegenReduction',
      increment: {
        value: 5,
        stat: undefined,
      },
    },
    craftingMinor: {
      stat: 'maxpool',
      increment: {
        value: 0.35,
        stat: 'maxpool',
      },
    },
    combat: (threshold) => ({
      ...majorDantianCombatBuff,
      forgingTooltip: tr(
        'Store <num>{stored}%</num> of both your starting <name>Barrier</name> and subsequent barrier gains. When your barrier breaks, restore the stored amount and clear it (<num>{uses}</num> [[{uses} | 1 : time | times]]).',
        { stored: 150, uses: threshold },
      ),
      onCombatStartEffects: [
        {
          kind: 'setState',
          key: 'barrierStored',
          value: { value: 1.5, stat: 'barrier' },
          mode: 'set',
        },
      ],
      tooltip:
        'Store <num>150%</num> of both your starting <name>Barrier</name> and subsequent barrier gains. When your barrier breaks, restore the stored amount, clear it, and lose <num>1</num> stack.',
      triggeredBuffEffects: [
        {
          trigger: `barrierGained`,
          effects: [
            {
              kind: 'setState',
              key: 'barrierStored',
              value: { value: 1.5, stat: undefined, eqn: `barrierAmount` },
              mode: 'add',
            },
          ],
        },
        {
          trigger: `barrierBroken`,
          effects: [
            {
              kind: 'barrier',
              amount: {
                value: 1,
                stat: undefined,
                eqn: 'barrierStored',
              },
            },
            {
              kind: 'setState',
              key: 'barrierStored',
              value: { value: 0, stat: undefined },
              mode: 'set',
            },
            {
              kind: 'add',
              amount: {
                value: -1,
                stat: undefined,
              },
            },
          ],
        },
      ],
      stacks: threshold,
    }),
    crafting: (tier) => ({
      internalState: { releaseReserve: 0 },
      initialState: { releaseReserve: '0' },
      tooltip: tr(
        'Once your <name>Qi Pool</name> falls below <num>{threshold}%</num>, restore <num>{poolRecovery}%</num> of your maximum Qi Pool and gain <num>{actions}</num> stacks of {createBuff.buff}. Then remove this buff.',
        {
          threshold: dantianRecoveryThreshold,
          poolRecovery: infiniteDantianPoolRecovery * 100,
          actions: dantianRecoveryActions,
        },
      ),
      effects: [
        {
          kind: 'setState',
          key: 'releaseReserve',
          condition: { kind: 'pool', percentage: dantianRecoveryThreshold, mode: 'less' },
          value: { value: 1, stat: undefined },
        },
        {
          kind: 'createBuff',
          condition: { kind: 'condition', condition: 'releaseReserve > 0' },
          buff: {
            name: 'dantianRecovery',
            displayName: 'Infinite Dantian',
            icon: dantianIcon,
            canStack: true,
            stacks: 1,
            displayLocation: 'none',
            stats: { qiCostReduction: { value: 10 * tier, stat: undefined } },
            effects: [{ kind: 'addStack', stacks: { value: -1, stat: undefined } }],
          },
          stacks: { value: dantianRecoveryActions, stat: undefined },
        },
        {
          kind: 'pool',
          condition: { kind: 'condition', condition: 'releaseReserve > 0' },
          amount: { value: infiniteDantianPoolRecovery, stat: 'maxpool' },
        },
        { kind: 'negate', condition: { kind: 'condition', condition: 'releaseReserve > 0' } },
      ],
    }),
  },
  {
    name: 'Everflowing Dantian',
    displayName: 'Everflowing Dantian',
    tierNames: {
      initial: 'Wellspring Dantian',
      minor: 'Worldspring Dantian',
      major: 'Everflowing Dantian',
    },
    icon: flowingDantianIcon,
    combatMinor: {
      stat: 'barrierBoost',
      increment: {
        value: 20,
        stat: undefined,
      },
    },
    craftingMinor: {
      stat: 'qiBoost',
      increment: {
        value: 20,
        stat: undefined,
      },
    },
    combat: (tier) => ({
      additionalVariables: { roundBarrierPeak: 0, barrierRoundTracked: 0 },
      initialState: { roundBarrierPeak: '0', barrierRoundTracked: '0' },
      tooltip: tr(
        'Track your highest <name>Barrier</name> each round. At the start of the next round, restore <num>{recovery}%</num> of the Barrier missing from that amount.',
        { recovery: 10 * (tier + 1) },
      ),
      stateTooltip: 'Highest Barrier this round: <num>{roundBarrierPeak}</num>',
      triggeredBuffEffects: [
        {
          trigger: 'barrierGained',
          effects: [
            {
              kind: 'setState',
              key: 'roundBarrierPeak',
              value: { value: 1, stat: undefined, eqn: 'max(roundBarrierPeak, barrier)' },
              mode: 'set',
            },
          ],
        },
      ],
      onRoundStartEffects: [
        {
          kind: 'barrier',
          condition: { kind: 'condition', condition: 'barrierRoundTracked > 0' },
          amount: {
            value: (10 * (tier + 1)) / 100,
            stat: undefined,
            eqn: 'max(0, roundBarrierPeak - barrier)',
          },
        },
        {
          // Start the new round from the actual barrier after recovery resolves.
          kind: 'defer',
          effects: [
            {
              kind: 'setState',
              key: 'roundBarrierPeak',
              value: { value: 1, stat: 'barrier' },
              mode: 'set',
            },
          ],
        },
        {
          kind: 'setState',
          key: 'barrierRoundTracked',
          value: { value: 1, stat: undefined },
          mode: 'set',
        },
      ],
    }),
    crafting: (tier) => ({
      effects: [{ kind: 'pool', amount: { value: tier, stat: undefined } }],
    }),
  },
  {
    name: 'Singularity Dantian',
    displayName: 'Singularity Dantian',
    tierNames: {
      initial: 'Worldcore Dantian',
      minor: 'Starcore Dantian',
      major: 'Singularity Dantian',
    },
    icon: condensedDantianIcon,
    combatMajorIncrement: tr('+{cap}% to the Damage Boost cap', {
      cap: singularityDamageBoostCapPerThreshold,
    }),
    combatMinor: {
      stat: 'barrierDR',
      increment: {
        value: 5,
        stat: undefined,
        scaling: 'stacks',
      },
    },
    craftingMinor: {
      stat: 'qiCostReduction',
      increment: {
        value: 5,
        stat: undefined,
      },
    },
    combat: (tier) => ({
      stats: {
        damageBoost: {
          value: tier,
          stat: undefined,
          eqn: `maxbarrier > 0 ? min(${singularityDamageBoostCapPerThreshold}, max(0, barrier / maxbarrier) * 10) : 0`,
        },
      },
      statsTooltip: tr(
        'Gain <num>{boost}%</num> <name>Damage Boost</name> per <num>{fullness}%</num> your barrier is filled, up to <num>{cap}%</num> Damage Boost.',
        { boost: tier, fullness: 10, cap: tier * singularityDamageBoostCapPerThreshold },
      ),
    }),
    crafting: (tier) => ({
      stats: {
        completionBoost: {
          value: tier,
          stat: undefined,
          eqn: 'maxpool > 0 ? max(0, pool / maxpool) * 30 : 0',
        },
        perfectionBoost: {
          value: tier,
          stat: undefined,
          eqn: 'maxpool > 0 ? max(0, pool / maxpool) * 30 : 0',
        },
      },
      statsTooltip: tr(
        'Gain <num>{boost}%</num> <name>Completion Boost</name> and <name>Perfection Boost</name> per <num>{fullness}%</num> your <name>Qi Pool</name> is filled.',
        { boost: tier * 0.3, fullness: 1 },
      ),
    }),
  },
];

export const dantianForging: ForgedStatDefinition = {
  thresholds: { minor: { at: 15, interval: 10 }, major: { at: 20, interval: 10 } },
  scaling: {
    maxbarrier: { percentPerPoint: 30 },
    maxpool: { percentPerPoint: 18.75 },
    qiAbsorption: { percentPerPoint: 15 },
    masteryPoints: { percentPerPoint: 15 },
  },
  majorIncrement: tr('+1 Barrier Refill and +{costReduction}% Qi Cost Reduction', {
    costReduction: dantianCostReductionPerThreshold,
  }),
  base: {
    tierNames,
    name: tierNames.initial,
    displayName: tierNames.major,
    icon: dantianIcon,
    combatMinor: minorDantianCombatEffects,
    craftingMinor: minorDantianCraftingEffects,
    combat: (tier) => majorDantianCombatBuffs(tier).buff,
    crafting: (tier) => majorDantianCraftingBuffs(tier).buff,
  },
  paths: Object.fromEntries(dantianPaths.map((path) => [path.name, path])),
};

export const dantian: PhysicalStatDefinition = {
  scaling: {
    maxbarrier: {
      base: 10000,
      label: tr('Max Barrier', {}, 'combatStat'),
      scalingMode: 'percentOfBase',
      percentPerPoint: 22.5,
    },
    maxpool: {
      base: 180,
      label: tr('Max Qi Pool', {}, 'craftingStat'),
      scalingMode: 'percentOfBase',
      percentPerPoint: 15,
    },
    qiAbsorption: {
      base: 100,
      label: tr('Qi Absorption'),
      scalingMode: 'percentOfBase',
      percentPerPoint: 10,
      usesBaseStats: true,
    },
    masteryPoints: {
      base: 100,
      label: tr('Mastery Points'),
      scalingMode: 'percentOfBase',
      percentPerPoint: 10,
      usesBaseStats: true,
    },
  },
  forging: dantianForging,
};

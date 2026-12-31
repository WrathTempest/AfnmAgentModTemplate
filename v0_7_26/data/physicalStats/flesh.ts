import type { PhysicalStatDefinition } from '../../types/physicalStatDefinition';
import type { ForgedStatPath, ForgedStatDefinition } from '../../types/forgeThreshold';
import { tr } from '../../util/translation';
import fleshIcon from '../../assets/ui/physicalStats/flesh.svg';
import regeneratingFleshIcon from '../../assets/ui/physicalStats/regeneratingFlesh.svg';
import shelteringFleshIcon from '../../assets/ui/physicalStats/shelteringFlesh.svg';
import { Buff, CraftingBuff } from '../../types';
import {
  CombatBuffThresholdEffects,
  CraftingBuffThresholdEffects,
} from '../../types/forgeThreshold';

const tierNames = { initial: 'Dragon Flesh', minor: 'Adamant Flesh', major: 'Immortal Flesh' };

export const fleshResistancePerThreshold = 10;
export const fleshMaxResistance = 75;

export const minorFleshCombatEffects: ForgedStatPath['combatMinor'] = {
  stat: 'maxhp',
  increment: {
    value: 0.25,
    stat: 'maxhp',
  },
};

const majorFleshCombatBuff = (threshold: number, resistanceMultiplier = 1): Buff => {
  const resistance = Math.min(
    fleshMaxResistance,
    Math.round(fleshResistancePerThreshold * threshold * resistanceMultiplier),
  );
  const statsTooltip = tr(
    'Gain <num>{perPercent}%</num> <name>Damage Resistance</name> per <num>1%</num> <name>Temporary Health</name>, capped at <num>{resistance}%</num> (maximum <num>{maximumResistance}%</num>).<br>Gain <num>{perPercent}%</num> <name>Barrier Resistance</name> per <num>1%</num> <name>Barrier</name>, capped at <num>{resistance}%</num>.',
    { perPercent: resistance / 100, resistance, maximumResistance: fleshMaxResistance },
  );
  return {
    forgingTooltip: statsTooltip,
    name: tierNames.initial,
    displayName: tierNames.major,
    icon: fleshIcon,
    canStack: false,
    statsTooltip,
    stats: {
      dr: {
        value: resistance,
        stat: undefined,
        eqn: 'maxhp > 0 ? min(1, max(0, temphp / maxhp)) : 0',
      },
      barrierDR: {
        value: resistance,
        stat: undefined,
        eqn: 'maxbarrier > 0 ? min(1, max(0, barrier / maxbarrier)) : 0',
      },
    },
    stacks: 1,
  };
};

export const majorFleshCombatBuffs = (threshold: number): CombatBuffThresholdEffects => {
  return { buff: majorFleshCombatBuff(threshold) };
};

export const minorFleshCraftingEffects: ForgedStatPath['craftingMinor'] = {
  stat: 'maxpool',
  increment: {
    value: 0.25,
    stat: 'maxpool',
  },
};

const majorFleshCraftingBuff = (threshold: number): CraftingBuff => {
  return {
    forgingTooltip: tr(
      'Prevent the first <num>{uses}</num> [[{uses} | 1 : time | times]] you would lose stability.',
      { uses: threshold },
    ),
    name: tierNames.initial,
    displayName: tierNames.major,
    icon: fleshIcon,
    canStack: false,
    stats: undefined,
    effects: [],
    tooltip: tr(
      'Prevent the first <num>{uses}</num> [[{uses} | 1 : time | times]] you would lose stability.',
      { uses: threshold },
    ),
    additionalVariables: { preventedStabilityLosses: 0, preventionLimit: threshold },
    craftingEffectInterceptors: [
      {
        scope: 'resource',
        appliesTo: ['stability'],
        trigger: {
          kind: 'condition',
          condition: 'amount < 0 && preventedStabilityLosses < preventionLimit',
        },
        modifier: { kind: 'multiply', value: 0 },
        effects: [
          {
            kind: 'setState',
            key: 'preventedStabilityLosses',
            mode: 'add',
            value: { value: 1, stat: undefined },
          },
        ],
      },
    ],
    stacks: 1,
    displayLocation: 'none',
  };
};

export const majorFleshCraftingBuffs = (threshold: number): CraftingBuffThresholdEffects => {
  return { buff: majorFleshCraftingBuff(threshold) };
};

const fleshRevivalHealthFraction = 0.5;
const fleshRevivalStability = 30;

// Each choice owns its presentation, minor rewards, and tier-scaled major effects.
export const fleshPaths: ForgedStatPath[] = [
  {
    name: 'Boundless Flesh',
    displayName: 'Boundless Flesh',
    tierNames: { initial: 'Divine Flesh', minor: 'Adamant Flesh', major: 'Boundless Flesh' },
    icon: fleshIcon,
    compareWithBase: true,
    combatMinor: {
      stat: 'maxhp',
      increment: {
        value: 0.35,
        stat: 'maxhp',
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
      ...majorFleshCombatBuff(threshold * 1.5, 1.25),
    }),
    crafting: (threshold) => ({
      ...majorFleshCraftingBuff(threshold * 2),
    }),
  },
  {
    name: 'Eternal Flesh',
    displayName: 'Eternal Flesh',
    tierNames: { initial: 'Undying Flesh', minor: 'Deathless Flesh', major: 'Eternal Flesh' },
    icon: regeneratingFleshIcon,
    combatMinor: {
      stat: 'healingBoost',
      increment: { value: 20, stat: undefined },
    },
    craftingMinor: {
      stat: 'stabilityBoost',
      increment: { value: 20, stat: undefined },
    },
    combat: (tier) => ({
      additionalVariables: { healthRecoveries: 0, recoveryLimit: tier },
      initialState: { healthRecoveries: '0', recoveryLimit: String(tier) },
      stateTooltip: 'Recoveries used: <num>{healthRecoveries}</num> / <num>{recoveryLimit}</num>',
      condition: {
        kind: 'condition',
        condition: 'hp <= 0 && healthRecoveries < recoveryLimit',
      },
      triggeredBuffEffects: [
        {
          // Resolve after generic and damage-type listeners so other damage
          // reactions can heal first. In particular, blood marks listen to
          // takeDamage-true and may bring the player back above zero.
          trigger: 'takeDamage-final',
          effects: [
            {
              kind: 'setState',
              key: 'healthRecoveries',
              value: { value: 1, stat: undefined },
              mode: 'add',
            },
            {
              kind: 'heal',
              amount: {
                value: fleshRevivalHealthFraction,
                stat: 'maxhp',
              },
            },
          ],
        },
      ],
      tooltip: tr(
        'When your health falls to <num>0</num> or lower, heal for <num>{health}%</num> maximum health. This can trigger <num>{uses}</num> [[{uses} | 1 : time | times]] per combat.',
        { uses: tier, health: fleshRevivalHealthFraction * 100 },
      ),
    }),
    crafting: (tier) => ({
      displayLocation: 'stabilityLeft',
      additionalVariables: { stabilityRecoveries: 0, recoveryLimit: tier },
      initialState: { stabilityRecoveries: '0', recoveryLimit: String(tier) },
      stateTooltip:
        'Recoveries used: <num>{stabilityRecoveries}</num> / <num>{recoveryLimit}</num>',
      triggeredEffects: [
        {
          trigger: 'stabilitySpent',
          effects: [
            {
              kind: 'setState',
              key: 'recoverNow',
              value: {
                value: 1,
                stat: undefined,
                eqn: 'stability <= 0 && stabilityRecoveries < recoveryLimit ? 1 : 0',
              },
            },
            {
              kind: 'setState',
              key: 'stabilityRecoveries',
              mode: 'add',
              condition: { kind: 'condition', condition: 'recoverNow == 1' },
              value: { value: 1, stat: undefined },
            },
            {
              kind: 'stability',
              condition: { kind: 'condition', condition: 'recoverNow == 1' },
              amount: { value: fleshRevivalStability, stat: undefined },
            },
          ],
        },
      ],
      tooltip: tr(
        'When your stability falls to <num>0</num> or lower, restore <num>{amount}</num> stability. This can trigger <num>{uses}</num> [[{uses} | 1 : time | times]] per craft.',
        { uses: tier, amount: fleshRevivalStability },
      ),
    }),
  },
  {
    name: 'Worldfortress Flesh',
    displayName: 'Worldfortress Flesh',
    tierNames: { initial: 'Bastion Flesh', minor: 'Citadel Flesh', major: 'Worldfortress Flesh' },
    icon: shelteringFleshIcon,
    combatMinor: {
      stat: 'barrierBoost',
      increment: { value: 25, stat: undefined },
    },
    craftingMinor: {
      stat: 'stabilityCostReduction',
      increment: { value: 5, stat: undefined },
    },
    combat: (tier) => ({
      stats: { maxbarrier: { value: 0.3 * tier, stat: 'hp' } },
      statsTooltip: tr(
        'Gain additional <name>Max Barrier</name> equal to <num>{percent}%</num> of your current health.',
        { percent: 30 * tier },
      ),
    }),
    crafting: (tier) => ({
      additionalVariables: { preventedMaxStabilityLosses: 0, preventionLimit: 2 * tier },
      craftingEffectInterceptors: [
        {
          scope: 'resource',
          appliesTo: ['maxStability'],
          trigger: {
            kind: 'condition',
            condition: 'amount < 0 && preventedMaxStabilityLosses < preventionLimit',
          },
          modifier: { kind: 'multiply', value: 0 },
          effects: [
            {
              kind: 'setState',
              key: 'preventedMaxStabilityLosses',
              mode: 'add',
              value: { value: 1, stat: undefined },
            },
          ],
        },
      ],
      tooltip: tr(
        'Prevent the first <num>{uses}</num> [[{uses} | 1 : loss | losses]] of maximum stability.',
        { uses: 2 * tier },
      ),
    }),
  },
];

export const fleshForging: ForgedStatDefinition = {
  thresholds: { minor: { at: 15, interval: 10 }, major: { at: 20, interval: 10 } },
  scaling: {
    maxhp: { percentPerPoint: 12.5 },
    maxpool: { percentPerPoint: 12.5 },
    barrierMitigation: { percentPerPoint: 1 },
  },
  majorIncrement: tr(
    '+{perPercent}% scaling and +{resistance}% max Resistance (up to {maximumResistance}%) and +1 Stability Loss Prevented',
    {
      perPercent: fleshResistancePerThreshold / 100,
      resistance: fleshResistancePerThreshold,
      maximumResistance: fleshMaxResistance,
    },
  ),
  base: {
    tierNames,
    name: tierNames.initial,
    displayName: tierNames.major,
    icon: fleshIcon,
    combatMinor: minorFleshCombatEffects,
    craftingMinor: minorFleshCraftingEffects,
    combat: (tier) => majorFleshCombatBuffs(tier).buff,
    crafting: (tier) => majorFleshCraftingBuffs(tier).buff,
  },
  paths: Object.fromEntries(fleshPaths.map((path) => [path.name, path])),
};

export const flesh: PhysicalStatDefinition = {
  scaling: {
    maxhp: {
      base: 10000,
      label: tr('Max Health', {}, 'combatStat'),
      scalingMode: 'percentOfBase',
      percentPerPoint: 10,
    },
    maxpool: {
      base: 90,
      label: tr('Max Qi Pool', {}, 'craftingStat'),
      scalingMode: 'percentOfBase',
      percentPerPoint: 10,
    },
    barrierMitigation: {
      base: 10,
      label: tr('Barrier Effectiveness', {}, 'combatStat'),
      scalingMode: 'percentagePoints',
      percentPerPoint: 1,
    },
  },
  forging: fleshForging,
};

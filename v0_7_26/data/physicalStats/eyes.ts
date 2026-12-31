import type { PhysicalStatDefinition } from '../../types/physicalStatDefinition';
import type { ForgedStatPath, ForgedStatDefinition } from '../../types/forgeThreshold';
import eyesIcon from '../../assets/ui/physicalStats/eyes.svg';
import patientEyesIcon from '../../assets/ui/physicalStats/patientEyes.svg';
import piercingEyesIcon from '../../assets/ui/physicalStats/piercingEyes.svg';
import {
  CombatBuffThresholdEffects,
  CraftingBuffThresholdEffects,
} from '../../types/forgeThreshold';
import { tr } from '../../util/translation';

const tierNames = { initial: 'Jade Eyes', minor: 'Diamond Eyes', major: 'Heavenly Eyes' };

export const eyesCritsRequired = 9;
export const eyesOvercritPerThreshold = 20;

const eyeForgingTooltip = (threshold: number) =>
  tr(
    'Every <num>{crits}</num> crits, gain <num>+{overcrit}%</num> <name>Overcrit</name> until your next crit.',
    { crits: eyesCritsRequired, overcrit: eyesOvercritPerThreshold * threshold },
  );

export const minorEyeCombatEffects: ForgedStatPath['combatMinor'] = {
  stat: 'overcrit',
  increment: {
    value: 5,
    stat: undefined,
  },
};

export const majorEyeCombatEffects = (threshold: number): CombatBuffThresholdEffects => {
  return {
    buff: {
      forgingTooltip: eyeForgingTooltip(threshold),
      name: tierNames.initial,
      displayName: tierNames.major,
      icon: eyesIcon,
      canStack: false,
      stats: undefined,
      initialState: { critsRemaining: String(eyesCritsRequired) },
      // Forging buffs are attached directly and bypass createBuff's state seeding.
      internalState: { critsRemaining: eyesCritsRequired },
      stateTooltip: 'Crits until bonus: <num>{critsRemaining}</num>',
      tooltip: tr('Every <num>{crits}</num> crits, gain {buffSelf.buff} until your next crit.', {
        crits: eyesCritsRequired,
      }),
      triggeredBuffEffects: [
        {
          trigger: `critDamage`,
          effects: [
            {
              kind: 'setState',
              key: 'critsRemaining',
              mode: 'add',
              value: { value: -1, stat: undefined },
            },
            {
              kind: 'buffSelf',
              condition: { kind: 'condition', condition: 'critsRemaining <= 0' },
              buff: {
                name: 'eyesCritReady',
                displayName: tierNames.major,
                icon: eyesIcon,
                canStack: false,
                tooltip: 'Removed after your next crit.',
                stats: {
                  overcrit: {
                    value: eyesOvercritPerThreshold * threshold,
                    stat: undefined,
                  },
                },
                triggeredBuffEffects: [{ trigger: 'critDamage', effects: [{ kind: 'negate' }] }],
                stacks: 1,
              },
              amount: {
                value: 1,
                stat: undefined,
              },
            },
            {
              kind: 'setState',
              key: 'critsRemaining',
              condition: { kind: 'condition', condition: 'critsRemaining <= 0' },
              value: { value: eyesCritsRequired, stat: undefined },
            },
          ],
        },
      ],
      stacks: 1,
    },
  };
};

export const minorEyeCraftingEffects: ForgedStatPath['craftingMinor'] = {
  stat: 'overcrit',
  increment: {
    value: 5,
    stat: undefined,
  },
};

export const majorEyeCraftingEffects = (threshold: number): CraftingBuffThresholdEffects => {
  return {
    buff: {
      forgingTooltip: eyeForgingTooltip(threshold),
      name: tierNames.initial,
      displayName: tierNames.major,
      icon: eyesIcon,
      canStack: false,
      stats: undefined,
      effects: [],
      initialState: { critsRemaining: String(eyesCritsRequired) },
      internalState: { critsRemaining: eyesCritsRequired },
      stateTooltip: 'Crits until bonus: <num>{critsRemaining}</num>',
      tooltip: tr('Every <num>{crits}</num> crits, gain {createBuff.buff} until your next crit.', {
        crits: eyesCritsRequired,
      }),
      triggeredEffects: [
        {
          trigger: `crit`,
          effects: [
            {
              kind: 'setState',
              key: 'critsRemaining',
              mode: 'add',
              value: { value: -1, stat: undefined },
            },
            {
              kind: 'createBuff',
              condition: { kind: 'condition', condition: 'critsRemaining <= 0' },
              buff: {
                name: 'eyesCritReady',
                displayName: tierNames.major,
                icon: eyesIcon,
                canStack: false,
                tooltip: 'Removed after your next crit.',
                stats: {
                  overcrit: {
                    value: eyesOvercritPerThreshold * threshold,
                    stat: undefined,
                  },
                },
                stacks: 1,
                effects: [],
                triggeredEffects: [{ trigger: 'crit', effects: [{ kind: 'negate' }] }],
                displayLocation: 'none',
              },
              stacks: {
                value: 1,
                stat: undefined,
              },
            },
            {
              kind: 'setState',
              key: 'critsRemaining',
              condition: { kind: 'condition', condition: 'critsRemaining <= 0' },
              value: { value: eyesCritsRequired, stat: undefined },
            },
          ],
        },
      ],
      stacks: 1,
      displayLocation: 'none',
    },
  };
};

// Each choice owns its presentation, minor rewards, and tier-scaled major effects.
export const eyesPaths: ForgedStatPath[] = [
  {
    name: 'Empyrean Eyes',
    displayName: 'Empyrean Eyes',
    tierNames: { initial: 'Astral Eyes', minor: 'Celestial Eyes', major: 'Empyrean Eyes' },
    icon: eyesIcon,
    compareWithBase: true,
    combatMinor: {
      stat: 'overcrit',
      increment: {
        value: 7.5,
        stat: undefined,
      },
    },
    craftingMinor: {
      stat: 'overcrit',
      increment: {
        value: 7.5,
        stat: undefined,
      },
    },
    combat: (threshold) => ({
      forgingTooltip: tr(
        'Every <num>{crits}</num> crits, gain <num>+{overcrit}%</num> <name>Overcrit</name> until your next crit.',
        {
          crits: eyesCritsRequired,
          overcrit: Math.round(eyesOvercritPerThreshold * 1.25) * threshold,
        },
      ),
      canStack: false,
      stats: undefined,
      initialState: { critsRemaining: String(eyesCritsRequired) },
      internalState: { critsRemaining: eyesCritsRequired },
      stateTooltip: 'Crits until bonus: <num>{critsRemaining}</num>',
      tooltip: tr('Every <num>{crits}</num> crits, gain {buffSelf.buff} until your next crit.', {
        crits: eyesCritsRequired,
      }),
      triggeredBuffEffects: [
        {
          trigger: `critDamage`,
          effects: [
            {
              kind: 'setState',
              key: 'critsRemaining',
              mode: 'add',
              value: { value: -1, stat: undefined },
            },
            {
              kind: 'buffSelf',
              condition: { kind: 'condition', condition: 'critsRemaining <= 0' },
              buff: {
                name: 'eyesCritReady',
                displayName: 'Empyrean Eyes',
                icon: eyesIcon,
                canStack: false,
                tooltip: 'Removed after your next crit.',
                stats: {
                  overcrit: {
                    value: Math.round(eyesOvercritPerThreshold * 1.25) * threshold,
                    stat: undefined,
                  },
                },
                triggeredBuffEffects: [{ trigger: 'critDamage', effects: [{ kind: 'negate' }] }],
                stacks: 1,
              },
              amount: {
                value: 1,
                stat: undefined,
              },
            },
            {
              kind: 'setState',
              key: 'critsRemaining',
              condition: { kind: 'condition', condition: 'critsRemaining <= 0' },
              value: { value: eyesCritsRequired, stat: undefined },
            },
          ],
        },
      ],
      stacks: 1,
    }),
    crafting: (threshold) => ({
      forgingTooltip: tr(
        'Every <num>{crits}</num> crits, gain <num>+{overcrit}%</num> <name>Overcrit</name> until your next crit.',
        {
          crits: eyesCritsRequired,
          overcrit: Math.round(eyesOvercritPerThreshold * 1.25) * threshold,
        },
      ),
      canStack: false,
      stats: undefined,
      effects: [],
      initialState: { critsRemaining: String(eyesCritsRequired) },
      internalState: { critsRemaining: eyesCritsRequired },
      stateTooltip: 'Crits until bonus: <num>{critsRemaining}</num>',
      tooltip: tr('Every <num>{crits}</num> crits, gain {createBuff.buff} until your next crit.', {
        crits: eyesCritsRequired,
      }),
      triggeredEffects: [
        {
          trigger: `crit`,
          effects: [
            {
              kind: 'setState',
              key: 'critsRemaining',
              mode: 'add',
              value: { value: -1, stat: undefined },
            },
            {
              kind: 'createBuff',
              condition: { kind: 'condition', condition: 'critsRemaining <= 0' },
              buff: {
                name: 'eyesCritReady',
                displayName: 'Empyrean Eyes',
                icon: eyesIcon,
                canStack: false,
                tooltip: 'Removed after your next crit.',
                stats: {
                  overcrit: {
                    value: Math.round(eyesOvercritPerThreshold * 1.25) * threshold,
                    stat: undefined,
                  },
                },
                stacks: 1,
                effects: [],
                triggeredEffects: [{ trigger: 'crit', effects: [{ kind: 'negate' }] }],
                displayLocation: 'none',
              },
              stacks: {
                value: 1,
                stat: undefined,
              },
            },
            {
              kind: 'setState',
              key: 'critsRemaining',
              condition: { kind: 'condition', condition: 'critsRemaining <= 0' },
              value: { value: eyesCritsRequired, stat: undefined },
            },
          ],
        },
      ],
      stacks: 1,
      displayLocation: 'none',
    }),
  },
  {
    name: 'Heavenjudging Eyes',
    displayName: 'Heavenjudging Eyes',
    tierNames: { initial: 'Omen Eyes', minor: 'Oracle Eyes', major: 'Heavenjudging Eyes' },
    icon: patientEyesIcon,
    combatMinor: { stat: 'critmultiplier', increment: { value: 15, stat: undefined } },
    craftingMinor: { stat: 'critmultiplier', increment: { value: 15, stat: undefined } },
    combat: (tier) => ({
      finisherCritBonus: { critchance: 30 * tier, overcrit: 10 * tier },
      tooltip: tr(
        'The final technique in your stance gains <num>+{chance}%</num> <name>Crit Chance</name> and <num>+{overcrit}%</num> <name>Overcrit</name>.',
        { chance: 30 * tier, overcrit: 10 * tier },
      ),
    }),
    crafting: (tier) => ({
      critCycle: { interval: 5, critchance: 30 * tier, overcrit: 10 * tier },
      internalState: { actionsRemaining: 5 },
      initialState: { actionsRemaining: '5' },
      stateTooltip: 'Actions until bonus: <num>{actionsRemaining}</num>',
      tooltip: tr(
        'Every <num>{interval}</num> actions that crit gain <num>+{chance}%</num> <name>Crit Chance</name> and <num>+{overcrit}%</num> <name>Overcrit</name>.',
        { interval: 5, chance: 30 * tier, overcrit: 10 * tier },
      ),
    }),
  },
  {
    name: 'Worldpiercing Eyes',
    displayName: 'Worldpiercing Eyes',
    tierNames: {
      initial: 'Riftsight Eyes',
      minor: 'Voidpiercing Eyes',
      major: 'Worldpiercing Eyes',
    },
    icon: piercingEyesIcon,
    combatMinor: {
      stat: 'overcritCapBonus',
      increment: { value: 1, stat: undefined },
    },
    craftingMinor: {
      stat: 'overcritCapBonus',
      increment: { value: 1, stat: undefined },
    },
    combat: (tier) => ({
      overcritChainGrowth: 10 * tier,
      tooltip: tr(
        'The first additional <name>Overcrit</name> deals normal critical damage. Each subsequent Overcrit contributes <num>{growth}%</num> more damage than the previous one, compounding within each chain.',
        { growth: 10 * tier },
      ),
    }),
    crafting: (tier) => ({
      overcritChainGrowth: 10 * tier,
      tooltip: tr(
        'The first additional <name>Overcrit</name> grants normal completion or perfection. Each subsequent Overcrit contributes <num>{growth}%</num> more than the previous one, compounding within each chain.',
        { growth: 10 * tier },
      ),
    }),
  },
];

export const eyesForging: ForgedStatDefinition = {
  thresholds: { minor: { at: 15, interval: 10 }, major: { at: 20, interval: 10 } },
  scaling: {
    critchance: { percentPerPoint: 2.5 },
    combatCritMultiplier: { percentPerPoint: 12.5 },
    craftingCritMultiplier: { percentPerPoint: 12.5 },
  },
  majorIncrement: tr('+{overcrit}% Overcrit', { overcrit: eyesOvercritPerThreshold }),
  base: {
    tierNames,
    name: tierNames.initial,
    displayName: tierNames.major,
    icon: eyesIcon,
    combatMinor: minorEyeCombatEffects,
    craftingMinor: minorEyeCraftingEffects,
    combat: (tier) => majorEyeCombatEffects(tier).buff,
    crafting: (tier) => majorEyeCraftingEffects(tier).buff,
  },
  paths: Object.fromEntries(eyesPaths.map((path) => [path.name, path])),
};

export const eyes: PhysicalStatDefinition = {
  scaling: {
    critchance: {
      base: 0,
      label: tr('Crit Chance', {}, 'combatStat'),
      scalingMode: 'percentagePoints',
      percentPerPoint: 2,
    },
    combatCritMultiplier: {
      base: 125,
      label: tr('Crit Multiplier (Combat)'),
      scalingMode: 'percentagePoints',
      percentPerPoint: 10,
    },
    craftingCritMultiplier: {
      base: 125,
      label: tr('Crit Multiplier (Crafting)'),
      scalingMode: 'percentagePoints',
      percentPerPoint: 10,
    },
  },
  forging: eyesForging,
};

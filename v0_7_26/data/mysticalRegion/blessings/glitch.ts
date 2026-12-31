import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/glitch.png';

export const glitchBlessing: Blessing = {
  buff: {
    name: '(%£*!',
    displayName: '<glitch>(%£*!</glitch>',
    icon: icon,
    canStack: false,
    stats: {
      power: {
        value: 0.2,
        stat: 'power',
      },
      protection: {
        value: 20,
        stat: undefined,
      },
    },
    tooltip:
      'Before each technique, <num>50%</num> cha<glitch>&)*$</glitch> to {damage.amount} or <glitch>(&$^£%</glitch> or <glitch>&^**($)</glitch> {barrier.amount} <glitch>&*%$</glitch>.',
    beforeTechniqueEffects: [
      {
        kind: 'damage',
        condition: {
          kind: 'chance',
          percentage: 50,
        },
        amount: {
          value: 0.5,
          stat: 'power',
        },
      },
      {
        kind: 'barrier',
        hideAuxTooltip: '1',
        condition: {
          kind: 'chance',
          percentage: 50,
        },
        amount: {
          value: 0.5,
          stat: 'power',
        },
      },
      {
        kind: 'heal',
        condition: {
          kind: 'chance',
          percentage: 50,
        },
        amount: {
          value: 0.25,
          stat: 'power',
        },
      },
      {
        kind: 'damageSelf',
        condition: {
          kind: 'chance',
          percentage: 50,
        },
        amount: {
          value: 0.3,
          stat: 'power',
        },
      },
    ],
    stacks: 1,
    combatImage: {
      position: 'avatarEffect',
      effect: 'glitch',
    },
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'custom',
};

export const glitchPlusBlessing: Blessing = {
  buff: {
    name: '(%£*! +',
    displayName: '<glitch>(%£*!</glitch> +',
    icon: icon,
    canStack: false,
    stats: {
      power: {
        value: 0.2,
        stat: 'power',
      },
      protection: {
        value: 20,
        stat: undefined,
      },
    },
    tooltip:
      'Before each technique, <num>50%</num> cha<glitch>&)*$</glitch> to {damage.amount} or <glitch>(&$^£%</glitch> or <glitch>&^**($)</glitch> {barrier.amount} <glitch>&*%$</glitch> or gain <num>1</num> stack of <name><glitch>(%£*!</glitch> Empowerment</name>.',
    beforeTechniqueEffects: [
      {
        kind: 'damage',
        condition: {
          kind: 'chance',
          percentage: 50,
        },
        amount: {
          value: 0.5,
          stat: 'power',
        },
      },
      {
        kind: 'barrier',
        condition: {
          kind: 'chance',
          percentage: 50,
        },
        amount: {
          value: 0.5,
          stat: 'power',
        },
      },
      {
        kind: 'heal',
        condition: {
          kind: 'chance',
          percentage: 50,
        },
        amount: {
          value: 0.25,
          stat: 'power',
        },
      },
      {
        kind: 'buffSelf',
        condition: {
          kind: 'chance',
          percentage: 25,
        },
        buff: {
          name: '(%£*! Empowerment',
          displayName: '<glitch>(%£*!</glitch> Empowerment',
          icon: icon,
          canStack: true,
          stats: {
            power: {
              value: 0.05,
              stat: 'power',
              scaling: 'stacks',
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
        },
        amount: {
          value: 1,
          stat: undefined,
        },
      },
    ],
    stacks: 1,
    combatImage: {
      position: 'avatarEffect',
      effect: 'glitch',
    },
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'custom',
};

export const glitchBlessings = [glitchBlessing, glitchPlusBlessing];

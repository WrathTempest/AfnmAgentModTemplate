import { Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/HarmonicAlignment.png';

export const harmonicAlignment: Technique = {
  name: 'Harmonic Alignment',
  icon: icon,
  type: 'celestial',
  realm: 'lifeFlourishing',
  requirements: [
    {
      buff: sunlight,
      amount: 1,
    },
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Harmonic Alignment',
        icon: icon,
        canStack: true,
        stats: undefined,
        priority: 99,
        tooltip: `After each technique, if your <name>Moonlight</name> is higher than your <name>Sunlight</name> or vice versa, gain {barrier.amount} barrier and consume <num>1</num> stack of the higher one. If they are equal, gain double the barrier. This triggers before any other after technique effect.
          <br/>
          At the end of each round lose a stack.`,
        afterTechniqueEffects: [
          {
            kind: 'barrier',
            condition: {
              kind: 'condition',
              condition: `${flag(sunlight.name)} == ${flag(moonlight.name)}`,
            },
            amount: {
              value: 1.6,
              stat: 'power',
            },
          },
          {
            kind: 'barrier',
            condition: {
              kind: 'condition',
              condition: `${flag(moonlight.name)} > ${flag(sunlight.name)}`,
            },
            amount: {
              value: 0.8,
              stat: 'power',
            },
          },
          {
            kind: 'consumeSelf',
            condition: {
              kind: 'condition',
              condition: `${flag(moonlight.name)} > ${flag(sunlight.name)}`,
            },
            buff: moonlight,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'barrier',
            condition: {
              kind: 'condition',
              condition: `${flag(sunlight.name)} > ${flag(moonlight.name)}`,
            },
            amount: {
              value: 0.8,
              stat: 'power',
            },
          },
          {
            kind: 'consumeSelf',
            condition: {
              kind: 'condition',
              condition: `${flag(sunlight.name)} > ${flag(moonlight.name)}`,
            },
            buff: sunlight,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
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
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Harmonic Alignment', 1),
  },
};

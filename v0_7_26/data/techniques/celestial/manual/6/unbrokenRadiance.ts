import { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/celestial/unbrokenRadiance.png';
import { flag } from '../../../../../util/flag';
import { techniqueCompleteTrigger } from '../../../../../util/triggerKeys';
import { moonlight, sunlight } from '../../celestial';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

export const unbrokenRadianceBuff: Buff = {
  name: 'Unbroken Radiance',
  icon,
  type: 'celestial',
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'After each <name>Celestial</name> technique, if you have only <name>Sunlight</name>, gain {triggered.[0].amount} of <name>Sunlight</name>. If you have only <name>Moonlight</name>, gain {triggered.[1].amount} of <name>Moonlight</name>. At the end of each round lose a stack.',
  triggeredBuffEffects: [
    {
      trigger: techniqueCompleteTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: sunlight,
          condition: {
            kind: 'condition',
            condition: `school_celestial > 0 && ${flag(sunlight.name)} > 0 && ${flag(moonlight.name)} == 0`,
          },
          amount: { value: 2, stat: undefined },
        },
        {
          kind: 'buffSelf',
          buff: moonlight,
          condition: {
            kind: 'condition',
            condition: `school_celestial > 0 && ${flag(moonlight.name)} > 0 && ${flag(sunlight.name)} == 0`,
          },
          amount: { value: 2, stat: undefined },
        },
      ],
    },
  ],
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};

export const unbrokenRadiance: Technique = {
  name: 'Unbroken Radiance',
  icon,
  type: 'celestial',
  realm: 'lifeFlourishing',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: unbrokenRadianceBuff,
      amount: { value: 3, stat: undefined, upgradeKey: 'stacks' },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', unbrokenRadianceBuff.name, 1),
  },
};

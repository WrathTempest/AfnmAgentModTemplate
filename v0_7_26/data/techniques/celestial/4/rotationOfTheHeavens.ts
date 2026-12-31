import { Technique } from '../../../../types/technique';
import { celestialRotation } from '../celestial';

import icon from '../../../../assets/techniques/celestial/rotationOfTheHeavens.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const rotationOfTheHeavens: Technique = {
  name: 'Rotation Of The Heavens',
  icon: icon,
  type: 'celestial',
  realm: 'coreFormation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Rotation Of The Heavens',
        icon: icon,
        canStack: false,
        type: 'celestial',
        stats: undefined,
        tooltip:
          'Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, deal {damage.amount} damage. Removed at the end of the round.',
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              {
                kind: 'damage',
                amount: {
                  value: 1.2,
                  stat: 'power',
                  upgradeKey: 'power',
                },
              },
            ],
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
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};

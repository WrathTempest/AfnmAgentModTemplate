import { Technique } from '../../../../types';
import { metalShard, temperedTrigger, weaponReuseTrigger } from '../weapon';

import icon from '../../../../assets/techniques/weapon/TemperedArsenal.png';

export const temperedArsenal: Technique = {
  name: 'Tempered Arsenal',
  icon: icon,
  type: 'weapon',
  realm: 'lifeFlourishing',
  stanceRestriction: 'opener',
  costs: [
    {
      buff: metalShard,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Tempered Arsenal',
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'Each time you reuse a dancing weapon, <name>Temper</name> all your weapons by <num>1</num>. Removed at the end of the round.',
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: weaponReuseTrigger,
            effects: [
              {
                kind: 'trigger',
                triggerKey: temperedTrigger,
                amount: {
                  value: 1,
                  stat: undefined,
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
};

import type { Technique } from '../../../../../types/technique';
import { aspectType } from '../../../cloud/cloud';
import { temperedTrigger } from '../../../weapon/weapon';
import { ritualEndedTrigger } from '../../../blood/blood';
import requiemIcon from '../../../../../assets/techniques/tri/stormforgedRequiem.png';

export const stormforgedRequiem: Technique = {
  name: 'Stormforged Requiem',
  icon: requiemIcon,
  type: ['blood', 'cloud', 'weapon'],
  realm: 'pillarCreation',
  dropletCost: 3,
  maxInstances: 1,
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Stormforged Requiem',
        icon: requiemIcon,
        type: ['blood', 'cloud', 'weapon'],
        canStack: false,
        stats: undefined,
        isDroplet: true,
        stacks: 1,
        tooltip:
          'Each time a <name>Ritual</name> ends, add {triggered.[0].modifyBuffGroup.amount} stack to every <name>Storm Aspect</name> buff currently on you and <name>Temper</name> all your <name>Dancing Weapons</name> by {triggered.[0].trigger.amount}.',
        triggeredBuffEffects: [
          {
            trigger: ritualEndedTrigger,
            effects: [
              {
                kind: 'modifyBuffGroup',
                group: aspectType,
                amount: { value: 1, stat: undefined },
              },
              {
                kind: 'trigger',
                triggerKey: temperedTrigger,
                amount: { value: 1, stat: undefined },
              },
            ],
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

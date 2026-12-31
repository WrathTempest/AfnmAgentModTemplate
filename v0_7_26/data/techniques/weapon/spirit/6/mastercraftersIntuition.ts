import { Technique } from '../../../../../types';
import { temperedTrigger } from '../../weapon';
import iconAsset from '../../../../../assets/techniques/weapon/MastercraftersIntuition.png';

export const mastercraftersIntuition: Technique = {
  name: 'Mastercrafters Intuition',
  icon: iconAsset,
  type: 'weapon',
  realm: 'lifeFlourishing',
  dropletCost: 3,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Mastercrafters Intuition',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        stacks: 1,
        tooltip:
          'Any time you <name>Temper</name> your <name>Dancing Weapons</name>, gain <num>1</num> additional <name>Temper</name>.',
        triggeredBuffEffects: [
          {
            trigger: temperedTrigger,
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
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

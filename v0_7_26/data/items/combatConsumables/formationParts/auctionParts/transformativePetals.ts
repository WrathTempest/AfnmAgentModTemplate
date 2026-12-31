import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../../types';
import { ironBlossom, razorBlossom } from '../../../../techniques/blossom/blossom';
import icon from '../../../../../assets/item/combatConsumable/transformativePetals.png';

const transformativePetalsBuff: Buff = {
  vfx: [formationVfx],
  name: 'Transformative Petals Array',
  icon,
  canStack: false,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: {},
  buffType: 'Consumable',
  tooltip: `At the start of each round, gain {roundStart.[0].amount} of {roundStart.[0].buff} and {roundStart.[1].amount} of {roundStart.[1].buff}.`,
  priority: -1,
  onRoundStartEffects: [
    {
      kind: 'defer',
      scope: 'roundStart',
      effects: [
        {
          kind: 'buffSelf',
          buff: ironBlossom,
          amount: {
            value: 4,
            stat: undefined,
          },
        },
        {
          kind: 'buffSelf',
          buff: razorBlossom,
          amount: {
            value: 4,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const transformativePetals: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: transformativePetalsBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Transformative Petals',
  description:
    "This array utilizes the power of the environment's blossom qi to charge itself. Initially unintended for use in combat, it released its defensive and offensive might stored in the form of blossoms.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  affinity: `blossom`,
};

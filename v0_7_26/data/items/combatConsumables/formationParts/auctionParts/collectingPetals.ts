import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../../types';
import { fragrantBlossom } from '../../../../techniques/blossom/blossom';
import icon from '../../../../../assets/item/combatConsumable/collectingPetals.png';

//5 fragrant blossom a round/activation
const collectingPetalsBuff: Buff = {
  vfx: [formationVfx],
  name: 'Collecting Petals Array',
  icon,
  canStack: false,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: {},
  buffType: 'Consumable',
  tooltip: `At the start of each round, gain {buffSelf.amount} of {buffSelf.buff}.`,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const collectingPetals: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: collectingPetalsBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Collecting Petals',
  description:
    'An array that synergizes with blossom qi in the environment. Initially unintended for use in combat, it was used predominately in the protective or training formations of powerful organizations. Retroactively tweaked, this part assists in controlling and releasing techniques utilizing blossom qi.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  affinity: `blossom`,
};

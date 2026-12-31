import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../../types';
import { bloodCorruption } from '../../../../techniques/blood/blood';
import icon from '../../../../../assets/item/combatConsumable/corruptingPool.png';

const corruptingPoolBuff: Buff = {
  vfx: [formationVfx],
  name: 'Corrupting Pool Array',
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
      buff: bloodCorruption,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const corruptingPool: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: corruptingPoolBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Corrupting Pool',
  description:
    'This conglomeration of blood qi slowly fuses with the user of the array, corrupting and dirtying their blood. Initially unintended for use in combat, this array piece was a powerful tool for learning to wield that blood effectively. Retroactively tweaked to be utilized while mobile.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  affinity: `blood`,
};

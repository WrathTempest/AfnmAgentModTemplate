import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../../types';
import icon from '../../../../../assets/item/combatConsumable/purifyingPool.png';
import { bloodReservoir } from '../../../../techniques/blood/blood';

const purifyingPoolBuff: Buff = {
  vfx: [formationVfx],
  name: 'Purifying Pool Array',
  icon,
  canStack: false,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: {},
  buffType: 'Consumable',
  tooltip: `At the start of each round, gain {roundStart.buffSelf.amount} of {roundStart.buffSelf.buff}.`,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: bloodReservoir,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const purifyingPool: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: purifyingPoolBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Purifying Pool',
  description:
    'This almost holy mass of blood qi slowly cleanses the user of the array, preventing the blood corruption of typical blood techniques. Initially unintended for use in combat, this array can be the difference between succumbing to blood corruption or not. Retroactively tweaked to be utilized while mobile.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  affinity: `blood`,
};

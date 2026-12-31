import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../../types';
import { flow } from '../../../../techniques/fist/flow';
import icon from '../../../../../assets/item/combatConsumable/guidedFlow.png';

const guidedBuff: Buff = {
  vfx: [formationVfx],
  name: 'Guided Flow Array',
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
      buff: flow,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const guidedFlow: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: guidedBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Guided Flow',
  description:
    'An array that synergizes with fist qi in the environment. Initially unintended for use in combat, it was predominately used in the protective or training formations of powerful organizations. Retroactively tweaked, this array assists users in controlling and releasing techniques utilizing fist qi.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  affinity: `fist`,
};

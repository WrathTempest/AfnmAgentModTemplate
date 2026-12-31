import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../../types';
import { deadlyFocus } from '../../../../techniques/fist/deadlyFocus';
import icon from '../../../../../assets/item/combatConsumable/assertingFocus.png';

const assertingFocusBuff: Buff = {
  vfx: [formationVfx],
  name: 'Asserting Focus Array',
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
      buff: deadlyFocus,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const asssertingFocus: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: assertingFocusBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Asserting Focus',
  description:
    "An array element bridled with killing energy. Initially unintended for use in combat, it enhances the user's mental focus, allowing them to enter a state to more effectively execute their attacks. Retroactively tweaked to be usable while mobile.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  affinity: `fist`,
};

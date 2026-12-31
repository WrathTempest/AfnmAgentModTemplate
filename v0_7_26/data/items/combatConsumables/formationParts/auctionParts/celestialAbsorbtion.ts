import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../../types';
import { moonlight, sunlight } from '../../../../techniques/celestial/celestial';
import icon from '../../../../../assets/item/combatConsumable/celestialAbsorbtion.png';

const celestialAbsorptionBuff: Buff = {
  vfx: [formationVfx],
  name: 'Celestial Absorption Array',
  icon,
  canStack: false,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: {},
  buffType: 'Consumable',
  tooltip: `At the start of each round, gain {roundStart.[0].amount} of {roundStart.[0].buff} and {roundStart.[1].amount} of {roundStart.[1].buff}.`,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const celestialAbsorbtion: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: celestialAbsorptionBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Celestial Absorption',
  description:
    'An array that slowly condenses the power of the sun and the moon. Every cycle the user can utilize the power within for their own purposes, unleashing powerful celestial techniques without the typical setup. Initially unintended for use in combat and has been retroactively tweaked to be utilized while mobile.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  affinity: `celestial`,
};

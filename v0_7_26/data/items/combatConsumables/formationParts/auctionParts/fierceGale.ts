import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../../types';
import icon from '../../../../../assets/item/combatConsumable/fierceGale.png';
import { galeAspect } from '../../../../techniques/cloud/cloud';

const fierceGaleBuff: Buff = {
  vfx: [formationVfx],
  name: 'Fierce Gale Array',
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
      buff: galeAspect,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const fierceGale: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: fierceGaleBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Fierce Gale',
  description:
    "An array that that whips up a powerful gale force wind. Initially unintended for use in combat, the formation assimilates with the wind, increasing sensitivity to cloud qi and slowly protecting it's user. Now it has been retroactively tweaked to be utilized while mobile.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  affinity: `cloud`,
};

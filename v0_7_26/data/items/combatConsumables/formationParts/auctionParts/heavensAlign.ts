import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../../types';
import { lunarAttunement, solarAttunement } from '../../../../techniques/celestial/celestial';
import icon from '../../../../../assets/item/combatConsumable/heavensAlign.png';

const heavensAlignBuff: Buff = {
  vfx: [formationVfx],
  name: 'Heavens Align Array',
  icon,
  canStack: false,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: undefined,
  buffType: 'Consumable',
  tooltip: `At the start of each round, gain {roundStart.[0].amount} of {roundStart.[0].buff} and {roundStart.[1].amount} of {roundStart.[1].buff}.`,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: lunarAttunement,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: solarAttunement,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const heavensAlign: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: heavensAlignBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Heavens Align',
  description:
    "A powerful array that brings the user's qi into alignment with the celestial bodies. By mindfully creating alignment with the sun and moon, the user will find that their celestial techniques are utilized with greater ease and power. Initially unintended for use in combat and has been retroactively tweaked to be utilized while mobile.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  affinity: `celestial`,
};

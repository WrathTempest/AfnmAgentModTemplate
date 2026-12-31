import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../../types';
import { clouds } from '../../../../techniques/cloud/cloud';
import icon from '../../../../../assets/item/combatConsumable/condensingFog.png';

const condensingFogBuff: Buff = {
  vfx: [formationVfx],
  name: 'Condensing Fog Array',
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
      buff: clouds,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const condensingFog: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: condensingFogBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Condensing Fog',
  description:
    'This array slowly condenses clouds rippling with qi. Initially unintended for use in combat, it utilizes the empowering and ever growing energy of the clouds as fuel. Retroactively tweaked to be utilized while mobile.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  affinity: `cloud`,
};

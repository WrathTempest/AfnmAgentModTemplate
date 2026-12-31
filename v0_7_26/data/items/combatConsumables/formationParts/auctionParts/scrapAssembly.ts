import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../../types';
import { metalFragment } from '../../../../techniques/weapon/weapon';
import icon from '../../../../../assets/item/combatConsumable/scrapAssembly.png';

const scrapAssemblyBuff: Buff = {
  vfx: [formationVfx],
  name: 'Scrap Assembly Array',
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
      buff: metalFragment,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const scrapAssembly: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: scrapAssemblyBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Scrap Assembly',
  description:
    'Utilizing the metal qi absorbed from the environment, fragments of metal are assembled for use by the controller of the array. Initially unintended for use in combat, this array was previously widely distributed but had fallen out of favor due to the rise of more advanced arrays. Retroactively tweaked to be utilized while mobile.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  affinity: `weapon`,
};

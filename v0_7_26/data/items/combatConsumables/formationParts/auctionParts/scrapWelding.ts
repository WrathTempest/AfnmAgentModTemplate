import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../../types';
import { metalShard } from '../../../../techniques/weapon/weapon';
import icon from '../../../../../assets/item/combatConsumable/scrapWelding.png';

const scrapWeldingBuff: Buff = {
  vfx: [formationVfx],
  name: 'Part Welding Array',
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
      buff: metalShard,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const scrapWelding: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: scrapWeldingBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Part Welding',
  description:
    'A more advanced array in comparison to simpler assembly arrays, this powerful assistive array utilizes metal qi to collect and create shards usable by the controller of the array. Initially unintended for use in combat, it rarely appears outside of the most powerful factions, and has been retroactively tweaked to be utilized while mobile.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  affinity: `weapon`,
};

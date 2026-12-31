import type { BattleTreasureItem } from '../../../types/item';

import { formationVfx } from '../../vfx/techniques/formation';
import hammer from '../../../assets/item/battleTreasures/siegefireHammer.png';

export const siegefireHammer: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  vfx: [formationVfx],
  name: 'Siegefire Hammer',
  description:
    'Copper channels cross the flat face of this iron hammer. You can feel their raised edges beneath the thin red lacquer.',
  icon: hammer,
  colour: '#ed885a',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: { highest: 'health' },
  },
  triggeredEffects: [
    {
      trigger: 'martialReleased',
      every: 8,
      scope: 'side',
      cooldown: 4,
      effects: [
        {
          kind: 'damage',
          damageType: 'normal',
          amount: { value: 2, stat: 'power' },
          tooltip:
            "Deal damage equal to {damage.amount.percent} of the triggering ally's Power to the enemy with the most health.",
        },
      ],
    },
  ],
};

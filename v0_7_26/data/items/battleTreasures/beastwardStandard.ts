import type { BattleTreasureItem } from '../../../types/item';

import { formationVfx } from '../../vfx/techniques/formation';
import standard from '../../../assets/item/battleTreasures/beastwardStandard.png';

export const beastwardStandard: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
  vfx: [formationVfx],
  name: 'Beastward Standard',
  description:
    'A broad bronze pennant hangs from a short iron staff. You can feel rows of raised scales beneath the green cord wrapped around its grip.',
  icon: standard,
  colour: '#a8d69a',
  stats: { damageReduction: { value: 5, stat: undefined } },
  targetting: { target: 'selfOrAlly', type: 'all' },
  intervalEffects: [
    {
      interval: 15,
      effects: [
        {
          kind: 'barrier',
          amount: { value: 0.12, stat: undefined, scaling: 'target.maxbarrier' },
          tooltip:
            'Grant each ally a barrier equal to {barrier.amount.percent} of their maximum barrier.',
        },
        {
          kind: 'heal',
          amount: { value: 0.04, stat: undefined, scaling: 'target.maxhp' },
          tooltip: 'Heal each ally for {heal.amount.percent} of their maximum health.',
        },
      ],
    },
  ],
};

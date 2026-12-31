import type { BattleTreasureItem } from '../../../types/item';
import basin from '../../../assets/item/battleTreasures/rainBasin-v2.png';
import { monsoonVfx } from '../../vfx/techniques/monsoon';

export const rainBasin: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  name: 'Returning Rain Basin',
  description:
    "Water beads along the basin's jade rim. When you tilt it, the droplets cling to the stone.",
  icon: basin,
  vfx: [monsoonVfx],
  colour: '#70d6cf',
  targetting: {
    target: 'selfOrAlly',
    range: 'far',
    count: 1,
    selection: { lowest: 'healthPercent' },
  },
  intervalEffects: [
    {
      interval: 6,
      effects: [
        {
          kind: 'heal',
          amount: { value: 0.04, stat: undefined, scaling: 'target.maxhp' },
          tooltip:
            'Heal the ally with the lowest health percentage for {heal.amount.percent} of their maximum health.',
        },
      ],
    },
  ],
};

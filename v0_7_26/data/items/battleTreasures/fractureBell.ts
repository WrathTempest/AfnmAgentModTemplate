import type { BattleTreasureItem } from '../../../types/item';
import bell from '../../../assets/item/battleTreasures/fractureBell-v2.png';
import { ironVfx } from '../../vfx/techniques/iron';

export const fractureBell: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  name: 'Fracture Bell',
  description:
    'A thin crack runs from the rim to the crown of the bronze bell. You can feel its edges through the smooth lacquer.',
  icon: bell,
  vfx: [ironVfx],
  colour: '#8cd5ff',
  triggeredEffects: [
    {
      trigger: 'healthLost',
      healthBelow: 50,
      once: true,
      effects: [
        {
          kind: 'barrier',
          amount: { value: 0.2, stat: 'maxbarrier' },
          tooltip:
            'Grant that ally a barrier equal to {barrier.amount.percent} of their maximum barrier.',
        },
      ],
    },
  ],
};

import type { BattleTreasureItem } from '../../../types/item';

import { formationVfx } from '../../vfx/techniques/formation';
import lantern from '../../../assets/item/battleTreasures/outpostSignalLantern.png';

export const outpostSignalLantern: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
  vfx: [formationVfx],
  name: 'Outpost Signal Lantern',
  description:
    'Copper shutters enclose a thumb-sized amber bead. You can turn the ring beneath its handle to open every shutter at once.',
  icon: lantern,
  colour: '#edbf6b',
  triggeredEffects: [
    {
      trigger: 'healthLost',
      healthBelow: 35,
      once: true,
      effects: [
        {
          kind: 'barrier',
          amount: { value: 0.3, stat: undefined, scaling: 'target.maxbarrier' },
          tooltip:
            'Grant that ally a barrier equal to {barrier.amount.percent} of their maximum barrier.',
        },
        {
          kind: 'heal',
          amount: { value: 0.15, stat: undefined, scaling: 'target.maxhp' },
          tooltip: 'Heal that ally for {heal.amount.percent} of their maximum health.',
        },
      ],
    },
  ],
};

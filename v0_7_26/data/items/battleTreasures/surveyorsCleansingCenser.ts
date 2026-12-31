import type { BattleTreasureItem } from '../../../types/item';

import { formationVfx } from '../../vfx/techniques/formation';
import censer from '../../../assets/item/battleTreasures/surveyorsCleansingCenser.png';

export const surveyorsCleansingCenser: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  vfx: [formationVfx],
  name: "Surveyor's Cleansing Censer",
  description:
    'Fine holes pierce the lid of this square brass censer. A bitter herbal scent clings to your fingers when you lift its fitted ash tray.',
  icon: censer,
  colour: '#b9d1d7',
  targetting: { target: 'selfOrAlly', type: 'all' },
  intervalEffects: [
    {
      interval: 10,
      effects: [
        { kind: 'cleanse', amount: { value: 3, stat: undefined } },
        {
          kind: 'barrier',
          amount: { value: 0.06, stat: undefined, scaling: 'target.maxbarrier' },
          tooltip:
            'Grant each ally a barrier equal to {barrier.amount.percent} of their maximum barrier.',
        },
      ],
    },
  ],
};

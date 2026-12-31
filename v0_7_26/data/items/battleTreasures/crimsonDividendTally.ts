import type { BattleTreasureItem } from '../../../types/item';

import { formationVfx } from '../../vfx/techniques/formation';
import tally from '../../../assets/item/battleTreasures/crimsonDividendTally.png';

export const crimsonDividendTally: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  vfx: [formationVfx],
  name: 'Crimson Dividend Tally',
  description:
    'Red glass fills the counting grooves of a narrow silver tally. You can slide a square bead along its edge with your thumbnail.',
  icon: tally,
  colour: '#cf7186',
  triggeredEffects: [
    {
      trigger: 'damageDealt',
      cooldown: 3,
      effects: [
        {
          kind: 'heal',
          amount: { value: 0.35, stat: undefined, scaling: 'event.amount' },
          tooltip: 'Heal that ally for {heal.amount.percent} of the damage they dealt.',
        },
      ],
    },
  ],
};

import type { BattleTreasureItem } from '../../../types/item';
import tally from '../../../assets/item/battleTreasures/emberTally-v2.png';
import { sunVfx } from '../../vfx/techniques/sun';

export const emberTally: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  name: 'Ember Tally',
  description:
    'Three red notches cross the jade tally. They warm your fingertips as you trace them.',
  icon: tally,
  vfx: [sunVfx],
  colour: '#ffb36c',
  triggeredEffects: [
    {
      trigger: 'martialReleased',
      every: 3,
      effects: [
        {
          kind: 'finisherQi',
          amount: { value: 6, stat: undefined },
          tooltip: 'Grant that ally {finisherQi.amount} Finisher Qi.',
        },
      ],
    },
  ],
};

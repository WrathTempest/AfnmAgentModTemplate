import type { BattleTreasureItem } from '../../../types/item';
import chime from '../../../assets/item/battleTreasures/shelterChime-v2.png';
import { formationVfx } from '../../vfx/techniques/formation';

export const shelterChime: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  name: 'Shelter Chime',
  description:
    'Short bronze tubes hang from a square wooden frame. You hear a low note when they brush your wrist.',
  icon: chime,
  vfx: [formationVfx],
  colour: '#f0d589',
  targetting: { target: 'selfOrAlly', type: 'all' },
  triggeredEffects: [
    {
      trigger: 'specialsReleased',
      cooldown: 8,
      scope: 'side',
      effects: [
        {
          kind: 'barrier',
          amount: { value: 0.05, stat: undefined, scaling: 'target.maxbarrier' },
          tooltip:
            'Grant each ally a barrier equal to {barrier.amount.percent} of their maximum barrier.',
        },
      ],
    },
  ],
};

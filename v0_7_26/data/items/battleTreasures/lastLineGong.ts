import type { BattleTreasureItem } from '../../../types/item';

import { formationVfx } from '../../vfx/techniques/formation';
import gong from '../../../assets/item/battleTreasures/lastLineGong.png';

export const lastLineGong: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  vfx: [formationVfx],
  name: 'Last Line Gong',
  description:
    'A thick bronze gong hangs from a red cord looped around its wooden stand. You can feel a raised ring of small shields around the rim.',
  icon: gong,
  colour: '#d1aa83',
  targetting: { target: 'selfOrAlly', type: 'all' },
  triggeredEffects: [
    {
      trigger: 'defeated',
      scope: 'side',
      cooldown: 10,
      effects: [
        {
          kind: 'heal',
          amount: { value: 0.12, stat: undefined, scaling: 'target.maxhp' },
          tooltip: 'Heal each surviving ally for {heal.amount.percent} of their maximum health.',
        },
        {
          kind: 'finisherQi',
          amount: { value: 10, stat: undefined },
        },
      ],
    },
  ],
};

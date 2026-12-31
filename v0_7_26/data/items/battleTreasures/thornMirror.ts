import type { BattleTreasureItem } from '../../../types/item';
import mirror from '../../../assets/item/battleTreasures/thornMirror-v2.png';
import { illusionVfx } from '../../vfx/techniques/illusion';
import { reflectedWardVfx } from '../../vfx/actions/reflected-ward';

export const thornMirror: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  name: 'Thorn Mirror',
  description: "The mirror's polished face shows your hand between a ring of narrow iron spikes.",
  icon: mirror,
  vfx: [{ ...illusionVfx, attack: [reflectedWardVfx] }],
  colour: '#eb92b5',
  targetting: { target: 'attacker', range: 'far', count: 1 },
  triggeredEffects: [
    {
      trigger: 'directHitTaken',
      cooldown: 4,
      effects: [
        {
          kind: 'damage',
          amount: { value: 0.3, stat: undefined, scaling: 'event.amount' },
          tooltip: "Deal {damage.amount.percent} of the hit's damage back to the attacker.",
        },
      ],
    },
  ],
};

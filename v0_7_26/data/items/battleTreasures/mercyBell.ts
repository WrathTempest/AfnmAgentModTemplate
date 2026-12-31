import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/mercyBell.png';
import { formationVfx } from '../../vfx/techniques/formation';

export const mercyBell: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Mercy Bell',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',

  description:
    "White silk is threaded through the bronze bell's handle. A pale jade clapper rests against its inner wall.",
  family: 'mercyBell',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  targetting: {
    target: 'selfOrAlly',
    range: 'far',
    selection: { lowest: 'healthPercent' },
    condition: {
      kind: 'condition',
      condition: 'target.isCreation == 0 && target.hp < target.maxhp',
    },
    count: 2,
  },
  triggeredEffects: [
    {
      trigger: 'defeated',
      condition: {
        kind: 'condition',
        condition: 'isCreation == 0',
      },
      scope: 'side',
      once: true,
      effects: [
        {
          kind: 'heal',
          amount: {
            value: 0.25,
            stat: undefined,
            scaling: 'target.maxhp',
          },
        },
      ],
    },
  ],
  tooltip:
    'When your first ally is defeated, heal the two surviving allies with the lowest Health percentages for {heal.amount.percent} of their Max Health.',
};

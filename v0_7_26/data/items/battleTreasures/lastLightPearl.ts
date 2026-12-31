import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/lastLightPearl.png';
import { formationVfx } from '../../vfx/techniques/formation';
import { tr } from '../../../util/translation';

export const lastLightPearl: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Last Light Pearl',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',

  description:
    'A cream pearl rests inside a gold lotus cage. Its pale light shows through the gaps between the petals.',
  family: 'lastLightPearl',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  targetting: { target: 'self' },
  triggeredEffects: [
    {
      trigger: 'healthLost',
      condition: {
        kind: 'condition',
        condition: 'isCreation == 0 && hp > 0',
      },
      healthBelow: 20,
      once: true,
      scope: 'side',
      effects: [
        {
          kind: 'heal',
          amount: {
            value: 0.3,
            stat: undefined,
            scaling: 'target.maxhp',
          },
        },
        {
          kind: 'dodge',
          hits: {
            value: 1,
            stat: undefined,
          },
          duration: {
            value: 3,
            stat: undefined,
          },
        },
      ],
    },
  ],
  tooltip: tr(
    'The first ally to fall below <num>{threshold}%</num> health and survive heals for {heal.amount.percent} of their maximum health and dodges their next direct hit within {dodge.duration} seconds (once per battle).',
    { threshold: 20 },
  ),
};

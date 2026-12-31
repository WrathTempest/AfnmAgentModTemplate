import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/siegebreakerHammer.png';
import { formationVfx } from '../../vfx/techniques/formation';
import { tr } from '../../../util/translation';

export const siegebreakerHammer: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Siegebreaker Hammer',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',

  description:
    "Dark iron plates cover the hammer's square head. You can feel its weight pull against the wrapped handle.",
  family: 'siegebreakerHammer',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: { highest: 'barrier' },
  },
  intervalEffects: [
    {
      interval: 5,
      casterCondition: {
        kind: 'condition',
        condition: 'isCreation == 0',
      },
      casterSelection: { highest: 'basePower' },
      effects: [
        {
          kind: 'damage',
          damageType: 'disruption',
          amount: {
            value: 0.8,
            stat: undefined,
            scaling: 'basePower',
          },
        },
      ],
    },
  ],
  tooltip: tr(
    "Every <num>{seconds}s</num>, deal <name>Disruption Damage</name> equal to {damage.amount.percent} of your strongest ally's Base Power to the enemy with the most barrier.",
    { seconds: 5 },
  ),
};

import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/rallyStandard.png';
import { formationVfx } from '../../vfx/techniques/formation';

export const rallyStandard: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Rally Standard',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',

  description:
    "Red tassels hang from the standard's ochre silk. The short wooden pole is wrapped in worn cord.",
  family: 'rallyStandard',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  targetting: {
    target: 'selfOrAlly',
    type: 'all',
    condition: {
      kind: 'condition',
      condition: 'target.isCreation == 0',
    },
  },
  intervalEffects: [
    {
      interval: 1,
      start: 0,
      once: true,
      casterCondition: {
        kind: 'condition',
        condition: 'isCreation == 0',
      },
      casterSelection: { highest: 'basePower' },
      effects: [
        {
          kind: 'createBuff',
          amount: {
            value: 1,
            stat: undefined,
          },
          requireUseful: true,
          buff: {
            name: 'Rally Standard Protection',
            icon: icon,
            canStack: false,
            unique: true,
            duration: {
              value: 8,
              stat: undefined,
            },
            stats: {
              ['actionSpeed']: {
                value: 20,
                stat: undefined,
              },
              ['movementSpeed']: {
                value: 50,
                stat: undefined,
              },
            },
          },
        },
      ],
    },
  ],
  tooltip:
    'At battle start, grant deployed allies {createBuff.stats.actionSpeed.percentage} Action Speed and {createBuff.stats.movementSpeed.percentage} Movement Speed for {createBuff.duration} seconds.',
};

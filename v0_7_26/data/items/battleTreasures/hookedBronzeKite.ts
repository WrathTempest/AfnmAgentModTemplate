import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/hookedBronzeKite.png';
import { formationVfx } from '../../vfx/techniques/formation';
import { tr } from '../../../util/translation';

export const hookedBronzeKite: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Hooked Bronze Kite',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',

  description:
    'The bronze kite has swept wings and hooked talons. A silk tether is wound beneath its hollow body.',
  family: 'hookedBronzeKite',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    ignoreRange: false,
    selection: 'furthest',
  },
  intervalEffects: [
    {
      interval: 8,
      start: 4,
      casterCondition: {
        kind: 'condition',
        condition: 'isCreation == 0',
      },
      casterSelection: 'frontline',
      effects: [
        {
          kind: 'move',
          mode: 'pull',
          amount: {
            value: 2,
            stat: undefined,
          },
        },
      ],
    },
  ],
  tooltip: tr(
    'Starting <num>{first}s</num> into battle and every <num>{seconds}s</num> after, your frontmost ally pulls the furthest enemy within <name>Far</name> range up to {move.amount} ground units toward themselves.',
    { first: 4, seconds: 8 },
  ),
};

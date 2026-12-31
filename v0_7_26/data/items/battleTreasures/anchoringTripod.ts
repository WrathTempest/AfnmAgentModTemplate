import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/anchoringTripod.png';
import { formationVfx } from '../../vfx/techniques/formation';
import { tr } from '../../../util/translation';

export const anchoringTripod: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Anchoring Tripod',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',

  description:
    'Three iron feet support the bronze tripod. A heavy amber stone fills the cup between them.',
  family: 'anchoringTripod',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'preparing',
    condition: {
      kind: 'condition',
      condition: 'target.castRemaining > 0',
    },
  },
  intervalEffects: [
    {
      interval: 8,
      start: 2,
      casterCondition: {
        kind: 'condition',
        condition: 'isCreation == 0',
      },
      casterSelection: { highest: 'basePower' },
      requireUseful: true,
      effects: [
        {
          kind: 'stun',
          duration: {
            value: 0.35,
            stat: undefined,
          },
        },
      ],
    },
  ],
  tooltip: tr(
    'Starting <num>{first}s</num> into battle, stun the enemy with the longest remaining technique preparation for {stun.duration} seconds (<num>{cooldown}s</num> cooldown).',
    { first: 2, cooldown: 8 },
  ),
};

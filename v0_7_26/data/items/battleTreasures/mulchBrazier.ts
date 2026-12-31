import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/mulchBrazier.png';
import { formationVfx } from '../../vfx/techniques/formation';
import { tr } from '../../../util/translation';

export const mulchBrazier: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Mulch Brazier',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',

  description:
    'Dark soil fills the iron brazier. Small mushrooms crowd the gaps beneath its bronze rim.',
  family: 'mulchBrazier',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  targetting: {
    target: 'ally',
    range: 'far',
    count: 1,
    ignoreRange: false,
    selection: { lowest: { resource: 'Grave Mulch' } },
    condition: {
      kind: 'condition',
      condition: 'target.isCreation == 0',
    },
  },
  triggeredEffects: [
    {
      trigger: 'defeated',
      condition: {
        kind: 'condition',
        condition: 'isCreation && event.hostile',
      },
      effects: [
        {
          kind: 'grantResource',
          resource: 'Grave Mulch',
          amount: {
            value: 2,
            stat: undefined,
          },
          normalizePower: true,
          sharedLimit: { perSecond: 1.5, burst: 3 },
          recipientCooldown: 2,
          limit: {
            perSecond: {
              value: 1,
              stat: undefined,
            },
            burst: {
              value: 2,
              stat: undefined,
            },
          },
        },
      ],
    },
  ],
  tooltip: tr(
    'When an enemy kills a friendly creation, give {grantResource.amount} <name>Grave Mulch</name> to an ally within <name>Far</name> (once every <num>{cooldown}s</num> per receiving ally).',
    { cooldown: 2 },
  ),
};

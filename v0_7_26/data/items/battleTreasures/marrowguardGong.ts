import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/marrowguardGong.png';
import { formationVfx } from '../../vfx/techniques/formation';
import { tr } from '../../../util/translation';

export const marrowguardGong: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Marrowguard Gong',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',

  description:
    'A pale bone ring is set into the bronze gong. Its wooden frame fits between your palms.',
  family: 'marrowguardGong',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  targetting: { target: 'self' },
  triggeredEffects: [
    {
      trigger: 'barrierGranted',
      condition: {
        kind: 'condition',
        condition: 'isCreation == 0 && event.sourceId != id && event.sourceFriendly',
      },
      effects: [
        {
          kind: 'grantResource',
          resource: 'Golden Marrow',
          amount: {
            value: 1,
            stat: undefined,
            eqn: 'event.amount / (0.6 * basePower)',
          },
          normalizePower: true,
          sharedLimit: { perSecond: 1.5, burst: 3 },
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
          queue: {
            capacity: {
              value: 2,
              stat: undefined,
            },
          },
        },
      ],
    },
  ],
  tooltip: tr(
    'When one ally grants barrier to another, the other ally gains <num>{amount}</num> <name>Golden Marrow</name> per <num>{percent}%</num> of their Base Power restored as barrier (up to <num>{rate}</num>/s per ally).',
    { amount: 1, percent: 60, rate: 1 },
  ),
};

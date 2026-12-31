import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/resonanceChime.png';
import { formationVfx } from '../../vfx/techniques/formation';
import { tr } from '../../../util/translation';

export const resonanceChime: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Resonance Chime',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',

  description:
    'Silver and bronze tubes hang beneath a curved jade frame. Violet beads separate their dark silk cords.',
  family: 'resonanceChime',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  targetting: {
    target: 'ally',
    range: 'far',
    count: 3,
    selection: { highest: 'finisherQiPercent' },
    condition: {
      kind: 'condition',
      condition:
        'target.isCreation == 0 && target.maxFinisherQi > 0 && target.finisherQi < target.maxFinisherQi',
    },
  },
  triggeredEffects: [
    {
      trigger: 'finisherReleased',
      condition: {
        kind: 'condition',
        condition: 'isCreation == 0',
      },
      scope: 'side',
      cooldown: 8,
      requireUseful: true,
      effects: [
        {
          kind: 'finisherQi',
          amount: {
            value: 10,
            stat: undefined,
          },
        },
      ],
    },
  ],
  tooltip: tr(
    'When an ally uses a Finisher, grant {finisherQi.amount} <name>Finisher Qi</name> each to up to <num>{count}</num> other allies closest to a full Finisher charge (<num>{cooldown}s</num> cooldown).',
    { count: 3, cooldown: 8 },
  ),
};

import { BATTLE_RANGE } from '../../../../battle/rules';
import { qiVfx } from '../../../vfx/techniques/qi';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';
import { slipstreamVfx } from '../../../vfx/actions/slipstream';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/none/flankingStep.png';

export const flankingStep: BattleArt = {
  name: 'Flanking Step',
  icon,
  vfx: [{ ...qiVfx, attack: [physicalStrikeVfx], support: [slipstreamVfx] }],
  type: 'utility',
  school: 'none',
  role: 'controller',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'backline',
  },
  castTime: 0.1,
  cooldown: 15,
  effects: [
    {
      kind: 'move',
      mode: 'flank',
      amount: {
        value: 1,
        stat: undefined,
        eqn: `max(0, distance - ${BATTLE_RANGE.touch})`,
      },
    },
  ],
  condition: {
    kind: 'condition',
    condition: 'canFlank == 1',
  },
};

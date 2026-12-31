import { BATTLE_RANGE } from '../../../../battle/rules';
import { qiVfx } from '../../../vfx/techniques/qi';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';
import { slipstreamVfx } from '../../../vfx/actions/slipstream';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/none/retreatingStep.png';

export const retreatingStep: BattleArt = {
  name: 'Retreating Step',
  icon,
  vfx: [{ ...qiVfx, attack: [physicalStrikeVfx], support: [slipstreamVfx] }],
  type: 'utility',
  school: 'none',
  role: 'protector',
  targetting: {
    target: 'self',
  },
  castTime: 0.1,
  cooldown: 10,
  effects: [
    {
      kind: 'move',
      mode: 'retreat',
      amount: { value: 2, stat: undefined },
    },
  ],
  condition: {
    kind: 'condition',
    condition: `nearestEnemyDistance <= ${BATTLE_RANGE.touch} && canRetreat == 1`,
  },
};

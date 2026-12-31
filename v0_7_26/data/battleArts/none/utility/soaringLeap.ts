import { BATTLE_RANGE } from '../../../../battle/rules';
import { qiVfx } from '../../../vfx/techniques/qi';
import { latticePounceVfx } from '../../../vfx/actions/lattice-pounce';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/none/soaringLeap.png';

export const soaringLeap: BattleArt = {
  name: 'Soaring Leap',
  icon,
  vfx: [{ ...qiVfx, attack: [latticePounceVfx] }],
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
  cooldown: 0,
  trigger: 'battleStart',
  oncePerBattle: true,
  effects: [
    {
      kind: 'move',
      mode: 'jumpToEnemy',
      amount: {
        value: 1,
        stat: undefined,
        eqn: `distance - ${BATTLE_RANGE.touch}`,
      },
    },
    {
      kind: 'barrier',
      targetting: 'self',
      amount: { value: 0.4, stat: 'power' },
    },
    {
      kind: 'damage',
      amount: { value: 0.367, stat: 'power' },
      damageType: 'normal',
    },
  ],
  condition: {
    kind: 'condition',
    condition: `distance > ${BATTLE_RANGE.touch}`,
  },
};

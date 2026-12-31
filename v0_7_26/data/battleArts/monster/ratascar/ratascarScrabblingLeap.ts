import type { BattleArt } from '../../../../types/battleArt';
import fang from '../../../../assets/monster/techniques/attack2.png';
import { ratascarScratches } from '../buffs/ratascarScratches';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';
import { BATTLE_RANGE } from '../../../../battle/rules';

export const ratascarScrabblingLeap: BattleArt = {
  name: 'Ratascar Scrabbling Leap',
  icon: fang,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'backline',
  },
  effects: [
    {
      kind: 'move',
      mode: 'jumpToEnemy',
      amount: { value: BATTLE_RANGE.far, stat: undefined },
    },
    {
      kind: 'damage',
      amount: { value: 0.528, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: ratascarScratches,
      amount: { value: 1, stat: undefined },
    },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 9,
};

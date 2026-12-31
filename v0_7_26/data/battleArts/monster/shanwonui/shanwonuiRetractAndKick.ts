import type { BattleArt } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const shanwonuiRetractAndKick: BattleArt = {
  name: 'Shanwonui Retract and Kick',
  icon: shell,
  type: 'special',
  school: 'none',
  role: 'protector',
  targetting: {
    target: 'enemy',
    range: 'touch',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'barrier',
      targetting: 'self',
      amount: { value: 0.631, stat: 'power' },
    },
    {
      kind: 'damage',
      amount: { value: 0.473, stat: 'power' },
      damageType: 'normal',
    },
    { kind: 'move', mode: 'knockback', amount: { value: 2, stat: undefined } },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 9,
};

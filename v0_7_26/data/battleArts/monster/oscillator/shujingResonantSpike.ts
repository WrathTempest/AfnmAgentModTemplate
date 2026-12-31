import type { BattleArt } from '../../../../types/battleArt';
import spike from '../../../../assets/monster/techniques/attack7.png';
import { shujingResonance } from '../buffs/shujingResonance';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const shujingResonantSpike: BattleArt = {
  name: 'Shujing Resonant Spike',
  icon: spike,
  type: 'martial',
  school: 'none',
  role: 'protector',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.34, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: shujingResonance,
      amount: { value: 1, stat: undefined },
      targetting: 'self',
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};

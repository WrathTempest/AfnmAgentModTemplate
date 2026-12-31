import type { BattleArt } from '../../../../types/battleArt';
import sweep from '../../../../assets/monster/techniques/attack5.png';
import { gorashiFrenzy } from '../buffs/gorashiFrenzy';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const gorashiFrenziedSweep: BattleArt = {
  name: 'Gorashi Frenzied Sweep',
  icon: sweep,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    type: 'cone',
    center: 'self',
    range: 'close',
    angle: 70,
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.6, stat: 'power' },
      damageType: 'normal',
    },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  costs: [
    { resource: gorashiFrenzy.name, amount: { value: 4, stat: undefined } },
  ],
  cooldown: 0,
};

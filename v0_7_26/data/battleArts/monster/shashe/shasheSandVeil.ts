import type { BattleArt } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const shasheSandVeil: BattleArt = {
  name: 'Shashe Sand Veil',
  icon: shell,
  type: 'special',
  school: 'none',
  role: 'protector',
  targetting: { target: 'self' },
  effects: [
    {
      kind: 'dodge',
      hits: { value: 1, stat: undefined },
      duration: { value: 2.04, stat: undefined },
    },
    { kind: 'barrier', amount: { value: 0.76, stat: 'power' } },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 10,
};

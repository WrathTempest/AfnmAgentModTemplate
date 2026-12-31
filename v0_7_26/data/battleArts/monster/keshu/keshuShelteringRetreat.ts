import type { BattleArt } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';
import { keshuShelteringShell } from '../buffs/keshuShelteringShell';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const keshuShelteringRetreat: BattleArt = {
  name: 'Keshu Sheltering Retreat',
  icon: shell,
  type: 'special',
  school: 'none',
  role: 'protector',
  targetting: {
    target: 'selfOrAlly',
    range: 'far',
    count: 1,
    selection: { lowest: 'healthPercent' },
    condition: {
      kind: 'condition',
      condition: 'target.hp < target.maxhp * 0.85',
    },
  },
  effects: [
    { kind: 'barrier', amount: { value: 0.523, stat: 'power' } },
    {
      kind: 'createBuff',
      buff: keshuShelteringShell,
      amount: { value: 1, stat: undefined },
    },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 9,
};

import type { BattleArt } from '../../../types/battleArt';
import { weaponVfx } from '../../vfx/techniques/weapon';
import { swordSweepVfx } from '../../vfx/actions/sword-sweep';
import { BATTLE_RANGE } from '../../../battle/rules';
import icon from '../../../assets/techniques/weapon/forgeFatecleaver.png';

export const greatSwordCleave: BattleArt = {
  name: 'Great Sword Cleave',
  icon,
  vfx: [{ ...weaponVfx, attack: [{ ...swordSweepVfx, size: 80, width: 18, impactSize: 48 }] }],
  type: 'martial',
  school: 'weapon',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'touch',
    count: 1,
    selection: 'closest',
    named: { enemies: { target: 'enemy', type: 'circle', center: 'self', range: 'close' } },
  },
  castTime: 0.5,
  cooldown: 1.5,
  effects: [
    {
      kind: 'move',
      mode: 'pull',
      targetting: 'enemies',
      amount: { value: BATTLE_RANGE.close, stat: undefined },
    },
    { kind: 'damage', targetting: 'enemies', amount: { value: 1, stat: 'power' } },
  ],
};

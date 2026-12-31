import type { BattleArt } from '../../../../types/battleArt';
import spike from '../../../../assets/monster/techniques/attack7.png';
import { stoneBeeSwarm } from '../buffs/stoneBeeSwarm';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const stoneBeeStingerRush: BattleArt = {
  name: 'Stone Bee Stinger Rush',
  icon: spike,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    count: 1,
    selection: { lowest: 'healthPercent' },
    range: 'touch',
  },
  effects: [
    {
      kind: 'detonateBuff',
      buff: stoneBeeSwarm.name,
      baseDamage: { value: 0.6, stat: 'power' },
      amount: { value: 0.3, stat: 'power' },
    },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 8,
  condition: {
    kind: 'resource',
    resource: stoneBeeSwarm.name,
    amount: 3,
    target: 'enemy',
  },
};

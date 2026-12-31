import { nativeVfx } from '../../vfx/techniques/native';
import { barbedSpitVfx } from '../../vfx/actions/barbed-spit';
import type { BattleArt } from '../../../types/battleArt';
import icon from '../../../assets/battleArts/monster/piercingBarb.png';
import { quarryScent } from './quarryScent/quarryScent';

export const piercingBarb: BattleArt = {
  name: 'Piercing Barb',
  icon,
  vfx: [
    { ...nativeVfx, attack: [{ ...barbedSpitVfx, size: 52, impactSize: 60 }] },
  ],
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: {
      highest: { resource: quarryScent.name },
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: quarryScent.name,
      amount: { value: 4, stat: undefined },
      target: 'enemy',
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.768, stat: 'power' },
      damageType: 'disruption',
    },
  ],
};

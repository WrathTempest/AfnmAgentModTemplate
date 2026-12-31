import { nativeVfx } from '../../vfx/techniques/native';
import { crushingImpactVfx } from '../../vfx/actions/crushing-impact';
import { machineWardVfx } from '../../vfx/actions/machine-ward';
import type { BattleArt, BattleBuff } from '../../../types/battleArt';
import icon from '../../../assets/battleArts/monster/hardenedHide.png';
import { feralDrive } from './feralDrive/feralDrive';

export const hardenedHideBuff: BattleBuff = {
  name: 'Hardened Hide',
  icon,

  canStack: false,
  duration: { value: 4, stat: undefined },

  stats: {
    damageReduction: { value: 25.7, stat: undefined },
  },
};

export const hardenedHide: BattleArt = {
  name: 'Hardened Hide',
  icon,
  vfx: [
    { ...nativeVfx, attack: [crushingImpactVfx], support: [machineWardVfx] },
  ],
  type: 'special',
  school: 'none',
  role: 'protector',
  targetting: {
    target: 'self',
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: feralDrive.name,
      amount: { value: 5, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    { kind: 'barrier', amount: { value: 0.942, stat: 'power' } },
    {
      kind: 'createBuff',
      buff: hardenedHideBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
};

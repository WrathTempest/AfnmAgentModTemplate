import type { BattleArt } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';
import { azuritePressureNetwork } from '../buffs/azuritePressureNetwork';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const azuriteEmergencyPressureNetwork: BattleArt = {
  name: 'Azurite Emergency Pressure Network',
  icon: shell,
  type: 'finisher',
  school: 'none',
  role: 'protector',
  targetting: {
    target: 'selfOrAlly',
    type: 'all',
  },
  effects: [
    { kind: 'barrier', amount: { value: 0.408, stat: 'power' } },
    {
      kind: 'createBuff',
      buff: azuritePressureNetwork,
      amount: { value: 1, stat: undefined },
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  finisher: { requiredQi: 25 },
  castTime: 2.5,
  cooldown: 0,
};

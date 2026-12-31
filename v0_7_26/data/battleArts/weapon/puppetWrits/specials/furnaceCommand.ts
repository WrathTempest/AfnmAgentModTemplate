import type { BattleArt, BattleBuff } from '../../../../../types/battleArt';
import { weaponVfx } from '../../../../vfx/techniques/weapon';
import { brandingBladeVfx } from '../../../../vfx/actions/branding-blade';
import { machineWardVfx } from '../../../../vfx/actions/machine-ward';
import { puppetWrits } from '../puppetWrits';
import { boundPuppet } from '../../../summons/boundPuppet';
import icon from '../../../../../assets/battleArts/weapon/furnaceCommand.png';

export const furnaceCommandBuff: BattleBuff = {
  name: 'Reinforced Plating',
  icon,
  canStack: false,
  duration: { value: 4, stat: undefined },
  stats: { damageReduction: { value: 21.9, stat: undefined } },
};

export const furnaceCommand: BattleArt = {
  name: 'Furnace Command',
  icon,
  vfx: [
    { ...weaponVfx, attack: [brandingBladeVfx], support: [machineWardVfx] },
  ],
  type: 'special',
  school: 'weapon',
  role: 'protector',
  targetting: {
    target: 'owned',
    range: 'far',
    count: 1,
    creation: boundPuppet,
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: puppetWrits.name,
      amount: { value: 4, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    { kind: 'heal', amount: { value: 0.702, stat: 'power' } },
    { kind: 'barrier', amount: { value: 0.438, stat: 'power' } },
    {
      kind: 'createBuff',
      buff: furnaceCommandBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
};

import { weaponVfx } from '../../vfx/techniques/weapon';
import { puppetHammerVfx } from '../../vfx/actions/puppet-hammer';
import type { BattleArt } from '../../../types/battleArt';
import icon from '../../../assets/battleArts/creations/puppetHammer.png';

export const puppetHammer: BattleArt = {
  name: 'Puppet Hammer',
  icon,
  vfx: [{ ...weaponVfx, attack: [puppetHammerVfx] }],
  type: 'martial',
  school: 'weapon',
  role: 'protector',
  targetting: {
    target: 'enemy',
    range: 'touch',
    count: 1,
    selection: 'closest',
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    {
      kind: 'damage',
      amount: { value: 1, stat: 'power' },
      damageType: 'normal',
    },
  ],
};

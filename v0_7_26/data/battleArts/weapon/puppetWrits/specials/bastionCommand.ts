import type { BattleArt } from '../../../../../types/battleArt';
import { boundPuppet } from '../../../summons/boundPuppet';
import { weaponVfx } from '../../../../vfx/techniques/weapon';
import { puppetHammerVfx } from '../../../../vfx/actions/puppet-hammer';
import { puppetWrits } from '../puppetWrits';
import icon from '../../../../../assets/battleArts/weapon/bastionCommand.png';

export const bastionCommand: BattleArt = {
  name: 'Bastion Command',
  icon,
  vfx: [{ ...weaponVfx, attack: [puppetHammerVfx], support: [] }],
  type: 'special',
  school: 'weapon',
  role: 'striker',
  targetting: {
    target: 'owned',
    range: 'far',
    count: 1,
    creation: boundPuppet,
    named: {
      enemies: {
        target: 'enemy',
        type: 'circle',
        center: 'source',
        range: 'close',
        origin: 'selectedSummon',
      },
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [{ resource: puppetWrits.name, amount: { value: 5, stat: undefined }, target: 'self' }],
  effects: [
    {
      kind: 'damage',
      targetting: 'enemies',
      amount: { value: 0.9, stat: 'power' },
    },
    { kind: 'stun', targetting: 'enemies', duration: { value: 0.5, stat: undefined } },
  ],
};

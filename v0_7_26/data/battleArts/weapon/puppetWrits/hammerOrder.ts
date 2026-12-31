import { boundPuppet } from '../../summons/boundPuppet';
import { weaponVfx } from '../../../vfx/techniques/weapon';
import { puppetHammerVfx } from '../../../vfx/actions/puppet-hammer';
import { machineWardVfx } from '../../../vfx/actions/machine-ward';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/weapon/hammerOrder.png';
import { puppetWrits } from './puppetWrits';

export const hammerOrder: BattleArt = {
  name: 'Hammer Order',
  icon,
  vfx: [{ ...weaponVfx, attack: [puppetHammerVfx], support: [machineWardVfx] }],
  type: 'martial',
  school: 'weapon',
  role: 'summoner',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.1, stat: 'power' },
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: puppetWrits,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'summon',
      targetting: 'self',
      unit: boundPuppet,
      amount: { value: 1, stat: undefined },
      maxActive: 1,
      rebuildDelay: 5,
      endsOnSourceDefeat: true,
    },
  ],
};

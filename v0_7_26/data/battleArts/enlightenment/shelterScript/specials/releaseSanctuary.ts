import type { BattleArt } from '../../../../../types/battleArt';
import { wardingInscription } from '../../inscriptions';
import { inscriptionSupportVfx } from '../../inscriptionEffects';
import { shelterScript } from '../shelterScript';

export const releaseSanctuary: BattleArt = {
  name: wardingInscription.name,
  icon: wardingInscription.icon,
  school: 'enlightenment',
  type: 'special',
  role: 'protector',
  vfx: [inscriptionSupportVfx],
  targetting: {
    target: 'ally',
    range: 'far',
    count: 1,
    selection: 'random',
  },
  castTime: 0.45,
  cooldown: 0,
  costs: [{ resource: shelterScript.name, amount: { value: 2, stat: undefined }, target: 'self' }],
  effects: [
    { kind: 'createBuff', buff: wardingInscription, amount: { value: 1, stat: undefined } },
  ],
};

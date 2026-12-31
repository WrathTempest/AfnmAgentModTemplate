import type { BattleArt } from '../../../../../types/battleArt';
import { mendingInscription } from '../../inscriptions';
import { inscriptionSupportVfx } from '../../inscriptionEffects';
import { shelterScript } from '../shelterScript';

export const awakeningInscription: BattleArt = {
  name: mendingInscription.name,
  icon: mendingInscription.icon,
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
  costs: [{ resource: shelterScript.name, amount: { value: 3, stat: undefined }, target: 'self' }],
  effects: [
    { kind: 'createBuff', buff: mendingInscription, amount: { value: 1, stat: undefined } },
  ],
};

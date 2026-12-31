import type { BattleArt } from '../../../../../types/battleArt';
import { ruptureInscription } from '../../inscriptions';
import { inscriptionSupportVfx } from '../../inscriptionEffects';
import { ruptureScript } from '../ruptureScript';

export const shatterScripture: BattleArt = {
  name: ruptureInscription.name,
  icon: ruptureInscription.icon,
  school: 'enlightenment',
  type: 'special',
  role: 'striker',
  vfx: [inscriptionSupportVfx],
  targetting: {
    target: 'ally',
    range: 'far',
    count: 1,
    selection: 'random',
  },
  castTime: 0.45,
  cooldown: 0,
  costs: [{ resource: ruptureScript.name, amount: { value: 4, stat: undefined }, target: 'self' }],
  effects: [
    { kind: 'createBuff', buff: ruptureInscription, amount: { value: 1, stat: undefined } },
  ],
};

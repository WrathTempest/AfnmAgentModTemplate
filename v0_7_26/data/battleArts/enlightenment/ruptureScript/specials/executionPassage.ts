import type { BattleArt } from '../../../../../types/battleArt';
import { volleyInscription } from '../../inscriptions';
import { inscriptionSupportVfx } from '../../inscriptionEffects';
import { ruptureScript } from '../ruptureScript';

export const executionPassage: BattleArt = {
  name: volleyInscription.name,
  icon: volleyInscription.icon,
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
  costs: [{ resource: ruptureScript.name, amount: { value: 3, stat: undefined }, target: 'self' }],
  effects: [{ kind: 'createBuff', buff: volleyInscription, amount: { value: 1, stat: undefined } }],
};

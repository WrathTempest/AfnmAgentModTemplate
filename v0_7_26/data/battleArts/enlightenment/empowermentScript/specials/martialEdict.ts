import type { BattleArt } from '../../../../../types/battleArt';
import { empowermentInscription } from '../../inscriptions';
import { inscriptionSupportVfx } from '../../inscriptionEffects';
import { empowermentScript } from '../empowermentScript';

export const martialEdict: BattleArt = {
  name: empowermentInscription.name,
  icon: empowermentInscription.icon,
  school: 'enlightenment',
  type: 'special',
  role: 'enhancer',
  vfx: [inscriptionSupportVfx],
  targetting: {
    target: 'ally',
    range: 'far',
    count: 1,
    selection: 'random',
  },
  castTime: 0.45,
  cooldown: 0,
  costs: [
    {
      resource: empowermentScript.name,
      amount: { value: 1, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'createBuff',
      buff: empowermentInscription,
      amount: { value: 1, stat: undefined },
    },
  ],
};

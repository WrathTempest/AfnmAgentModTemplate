import type { BattleArt } from '../../../../../types/battleArt';
import { flourishingInscription } from '../../inscriptions';
import { inscriptionSupportVfx } from '../../inscriptionEffects';
import { empowermentScript } from '../empowermentScript';

export const quickeningVerse: BattleArt = {
  name: flourishingInscription.name,
  icon: flourishingInscription.icon,
  school: 'enlightenment',
  type: 'special',
  role: 'enhancer',
  vfx: [inscriptionSupportVfx],
  targetting: {
    target: 'ally',
    range: 'far',
    count: 1,
    selection: 'random',
    condition: { kind: 'condition', condition: 'target.hasMartialResource > 0' },
  },
  castTime: 0.45,
  cooldown: 0,
  costs: [
    { resource: empowermentScript.name, amount: { value: 5, stat: undefined }, target: 'self' },
  ],
  effects: [
    { kind: 'createBuff', buff: flourishingInscription, amount: { value: 1, stat: undefined } },
  ],
};

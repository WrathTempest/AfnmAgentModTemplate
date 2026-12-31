import { Technique } from '../../../../../types';
import { shadowSickness, shadowReprieve } from '../../../../mine/shadowSickness';

import icon from '../../../../../assets/techniques/none/UmbralReprieve.png';

// A breather and a cash-in. For this one beat the dark closes over you: your shadow
// corruption (Shadow Sickness and the school's other corrupt bleeds) does not harm
// you, while you strike once for every stack of Shadow Sickness you carry. The
// deeper your debt, the heavier the blow. The reprieve is spent before your next
// technique, so it shields only this one.
export const umbralReprieve: Technique = {
  name: 'Umbral Reprieve',
  icon,
  type: 'none',
  noneType: 'Shadow',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: shadowSickness,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: shadowReprieve,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'barrier',
      amount: { value: 0.5, stat: 'power', scaling: shadowSickness.name },
    },
  ],
};

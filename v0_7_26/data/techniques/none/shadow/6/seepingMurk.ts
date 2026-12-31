import { Technique } from '../../../../../types';
import { shadowSickness } from '../../../../mine/shadowSickness';
import { corrosion } from './corrosion';

import icon from '../../../../../assets/techniques/none/SeepingMurk.png';

// A pact paid in your own life. You do not block or absorb anything here; you spend
// health, taking on Shadow Sickness that will bleed you over the coming techniques,
// and in return the murk seeps into the enemy as Corrosion, a power-scaled corrupt
// damage-over-time. Pure dark-pact: deepen your own corruption to rot the foe.
export const seepingMurk: Technique = {
  name: 'Seeping Murk',
  icon,
  type: 'none',
  noneType: 'Shadow',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: shadowSickness,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'damage',
      amount: { value: 0.5, stat: 'power', scaling: shadowSickness.name },
      damageType: 'corrupt',
    },
    {
      kind: 'buffTarget',
      buff: corrosion,
      amount: { value: 1, stat: undefined, scaling: shadowSickness.name },
    },
  ],
};

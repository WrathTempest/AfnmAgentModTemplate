import { bloodVfx } from '../../../../vfx/techniques/blood';
import { battleBloodforgeMantleVfx } from '../../../../vfx/actions/battle-bloodforge-mantle';
import type { BattleArt, BattleBuff } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/blood/bloodforgeMantle.png';
import { crimsonBurden } from '../crimsonBurden';
import { bloodforgedStrength } from '../../sharedBuffs/bloodforgedStrength';

export const bloodforgeMantleBuff: BattleBuff = {
  name: 'Bloodforge Mantle',
  icon,

  canStack: false,
  duration: { value: 9, stat: undefined },

  stats: {
    actionSpeed: { value: 28.4, stat: undefined },
  },
};

export const bloodforgeMantle: BattleArt = {
  name: 'Bloodforge Mantle',
  icon,
  vfx: [
    {
      ...bloodVfx,
      attack: [{ ...battleBloodforgeMantleVfx, delivery: 'impact' }],
      support: [battleBloodforgeMantleVfx],
    },
  ],
  type: 'special',
  school: 'blood',
  role: 'enhancer',
  targetting: {
    target: 'ally',
    range: 'far',
    count: 1,
    selection: 'random',
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: crimsonBurden.name,
      amount: { value: 3, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'createBuff',
      buff: bloodforgeMantleBuff,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'createBuff',
      buff: bloodforgedStrength,
      amount: { value: 3, stat: undefined },
    },
  ],
};

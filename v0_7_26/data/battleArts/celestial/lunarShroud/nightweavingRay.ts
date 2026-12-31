import { celestialVfx } from '../../../vfx/techniques/celestial';
import { blackHeavenCutVfx } from '../../../vfx/actions/black-heaven-cut';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/celestial/nightweavingRay.png';
import { lunarShroud } from './lunarShroud';
import { moonseal } from '../buffs/moonseal';
import { moonIdentity } from '../../../vfx/identities/moon';

export const nightweavingRay: BattleArt = {
  name: 'Nightweaving Ray',
  icon,
  vfx: [
    {
      ...celestialVfx,
      identity: moonIdentity,
      attack: [
        {
          ...blackHeavenCutVfx,
          count: 1,
          width: 5,
          hold: 0.15,
          duration: 0.7,
          size: 30,
          impactSize: 30,
        },
      ],
      support: [],
    },
  ],
  type: 'martial',
  school: 'celestial',
  role: 'controller',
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
      amount: { value: 0.35, stat: 'power' },
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: lunarShroud,
      amount: { value: 1, stat: undefined },
    },
    { kind: 'createBuff', buff: moonseal, amount: { value: 1, stat: undefined } },
  ],
};

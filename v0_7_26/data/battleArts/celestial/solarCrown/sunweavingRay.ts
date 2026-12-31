import { celestialVfx } from '../../../vfx/techniques/celestial';
import { whiteHeavenRayVfx } from '../../../vfx/actions/white-heaven-ray';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/celestial/sunweavingRay.png';
import { solarCrown } from './solarCrown';
import { sunbrand } from '../buffs/sunbrand';
import { sunIdentity } from '../../../vfx/identities/sun';

export const sunweavingRay: BattleArt = {
  name: 'Sunweaving Ray',
  icon,
  vfx: [
    {
      ...celestialVfx,
      identity: sunIdentity,
      attack: [
        {
          ...whiteHeavenRayVfx,
          count: 1,
          width: 5,
          hold: 0.12,
          size: 30,
          impactSize: 30,
        },
      ],
      support: [],
    },
  ],
  type: 'martial',
  school: 'celestial',
  role: 'striker',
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
      amount: { value: 0.176, stat: 'power' },
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: solarCrown,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'createBuff',
      buff: sunbrand,
      amount: { value: 2, stat: undefined },
      chargeFraction: { value: 0, stat: undefined },
    },
  ],
};

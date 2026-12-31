import { celestialVfx } from '../../../../vfx/techniques/celestial';
import { whiteHeavenRayVfx } from '../../../../vfx/actions/white-heaven-ray';
import { sunIdentity } from '../../../../vfx/identities/sun';
import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/celestial/daybreakSpear.png';
import { solarCrown } from '../solarCrown';
import { sunbrand } from '../../buffs/sunbrand';
export const solarLance: BattleArt = {
  name: 'Solar Lance',
  icon,
  vfx: [
    {
      ...celestialVfx,
      identity: sunIdentity,
      attack: [
        {
          ...whiteHeavenRayVfx,
          name: 'Solar Lance',
          count: 1,
          width: 22,
          hold: 0.5,
          travel: 0.1,
          size: 80,
          impactSize: 80,
        },
      ],
      support: [],
    },
  ],
  type: 'special',
  school: 'celestial',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      beam: { target: 'enemy', type: 'line', center: 'source', range: 'far', width: 'touch' },
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [{ resource: solarCrown.name, amount: { value: 4, stat: undefined }, target: 'self' }],
  effects: [
    { kind: 'damage', targetting: 'beam', amount: { value: 1.4, stat: 'power' } },
    {
      kind: 'createBuff',
      targetting: 'beam',
      buff: sunbrand,
      amount: { value: 3, stat: undefined },
    },
  ],
};

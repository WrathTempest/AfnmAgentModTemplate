import { celestialVfx } from '../../../../vfx/techniques/celestial';
import { solarEruptionVfx } from '../../../../vfx/actions/solar-eruption';
import { sunIdentity } from '../../../../vfx/identities/sun';
import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/celestial/sunsetBenediction.png';
import { solarCrown } from '../solarCrown';
import { sunbrand } from '../../buffs/sunbrand';
export const supernova: BattleArt = {
  name: 'Supernova',
  icon,
  vfx: [
    {
      ...celestialVfx,
      identity: sunIdentity,
      attack: [
        {
          ...solarEruptionVfx,
          name: 'Supernova',
          count: 1,
          size: 100,
          impactSize: 100,
          duration: 0.8,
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
    selection: { highest: { resource: sunbrand.name } },
    condition: { kind: 'condition', condition: 'target.Sunbrand > 0' },
    named: {
      blast: {
        target: 'enemy',
        type: 'circle',
        center: 'target',
        range: 'close',
      },
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: solarCrown.name,
      amount: { value: 6, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'detonateBuff',
      targetting: 'blast',
      buff: sunbrand.name,
      baseDamage: { value: 0.928, stat: 'power' },
      amount: { value: 0.169, stat: 'power' },
    },
  ],
};

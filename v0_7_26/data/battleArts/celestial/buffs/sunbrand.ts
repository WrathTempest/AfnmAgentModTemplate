import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/celestial/sunweavingRay.png';
import { celestialVfx } from '../../../vfx/techniques/celestial';
import { solarEruptionVfx } from '../../../vfx/actions/solar-eruption';
export const sunbrand: BattleBuff = {
  name: 'Sunbrand',
  icon,
  canStack: true,
  duration: { value: 6, stat: undefined },
  maxStacks: { value: 20, stat: undefined },
  targetting: { target: 'self' },
  intervalEffects: [
    {
      interval: 1,
      source: 'applier',
      vfx: [
        {
          ...celestialVfx,
          attack: [
            {
              ...solarEruptionVfx,
              name: 'Sunbrand Burn',
              count: 1,
              size: 18,
              impactSize: 22,
              duration: 0.35,
              travel: 0.03,
              charge: 0,
              hold: 0.1,
            },
          ],
          support: [],
        },
      ],
      effects: [
        {
          kind: 'damage',
          amount: { value: 0.025, stat: 'power', scaling: 'stacks' },
          chargeFraction: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

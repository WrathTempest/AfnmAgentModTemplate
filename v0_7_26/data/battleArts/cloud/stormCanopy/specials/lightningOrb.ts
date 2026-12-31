import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/cloud/lightningOrb.png';
import { cloudVfx } from '../../../../vfx/techniques/cloud';
import { lightningOrbVfx } from '../../../../vfx/actions/lightning-orb';
import { lightningOrbIdentity } from '../../../../vfx/identities/lightning-orb';
import { stormCanopy } from '../stormCanopy';
import { stormMantle } from '../../sharedBuffs/stormMantle';

export const lightningOrb: BattleArt = {
  name: 'Lightning Orb',
  icon,
  vfx: [{ ...cloudVfx, attack: [lightningOrbVfx], support: [] }],
  type: 'special',
  school: 'cloud',
  role: 'striker',
  tracking: 'reacquire',

  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: stormCanopy.name,
      amount: { value: 5, stat: undefined },
      target: 'self',
    },
  ],

  effects: [
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: stormMantle,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'field',
      name: 'Lightning Orb',
      targetting: { target: 'enemy', type: 'circle', range: 'close' },
      duration: { value: 4, stat: undefined },
      interval: 0.5,
      maxActive: 1,
      vfx: lightningOrbIdentity,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.15,
            stat: 'power',
            customScaling: { multiplier: 0.04, scaling: stormMantle.name },
          },
        },
      ],
    },
  ],
};

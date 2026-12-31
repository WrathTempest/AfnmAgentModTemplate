import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/cloud/chainLightning.png';
import { cloudVfx } from '../../../../vfx/techniques/cloud';
import { chainLightningVfx } from '../../../../vfx/actions/chain-lightning';
import { stormCanopy } from '../stormCanopy';
import { stormMantle } from '../../sharedBuffs/stormMantle';

export const chainLightning: BattleArt = {
  name: 'Chain Lightning',
  icon,
  vfx: [{ ...cloudVfx, attack: [chainLightningVfx], support: [] }],
  type: 'special',
  school: 'cloud',
  role: 'striker',
  tracking: 'reacquire',

  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      jumps: {
        target: 'enemy',
        range: 'far',
        count: 1,
        selection: 'random',
      },
    },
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
      kind: 'damage',
      amount: { value: 0.794, stat: 'power' },
      chain: {
        targetting: 'jumps',
        jumps: {
          value: 3,
          stat: undefined,
          additiveEqn: stormMantle.name,
        },
        damageMultiplier: 0.875,
        interval: 0.2,
      },
    },
  ],
};

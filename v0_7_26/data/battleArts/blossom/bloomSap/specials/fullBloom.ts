import { blossomVfx } from '../../../../vfx/techniques/blossom';
import { nourishingPetalsVfx } from '../../../../vfx/actions/nourishing-petals';
import { fullBloomVfx } from '../../../../vfx/actions/full-bloom';
import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/blossom/fullBloom.png';
import { bloomSap } from '../bloomSap';

export const fullBloom: BattleArt = {
  name: 'Full Bloom',
  icon,
  vfx: [{ ...blossomVfx, attack: [nourishingPetalsVfx], support: [fullBloomVfx] }],
  type: 'special',
  school: 'blossom',
  role: 'protector',
  targetting: {
    target: 'selfOrAlly',
    range: 'far',
    count: 1,
    selection: {
      lowest: 'healthPercent',
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: bloomSap.name,
      amount: { value: 3, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'heal',
      amount: { value: 1.75, stat: 'power' },
    },
    { kind: 'cleanse', amount: { value: 2, stat: undefined } },
  ],
};

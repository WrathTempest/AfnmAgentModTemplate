import { battleFistVfx } from '../../../vfx/techniques/battle-fist';
import { goldenPalmVfx } from '../../../vfx/actions/golden-palm';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fist/advancingPalm.png';
import { warCadence } from './warCadence';

export const advancingPalm: BattleArt = {
  name: 'Advancing Palm',
  icon,
  vfx: [{ ...battleFistVfx, attack: [goldenPalmVfx] }],
  type: 'martial',
  school: 'fist',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'touch',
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
      kind: 'barrier',
      targetting: 'self',
      amount: { value: 0.1, stat: 'power' },
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: warCadence,
      amount: { value: 1, stat: undefined },
    },
  ],
};

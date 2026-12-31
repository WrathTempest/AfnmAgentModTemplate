import { battleFistVfx } from '../../../vfx/techniques/battle-fist';
import { goldenPalmVfx } from '../../../vfx/actions/golden-palm';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fist/meridianSealingPalm.png';
import { goldenMarrow } from './goldenMarrow';

export const meridianSealingPalm: BattleArt = {
  name: 'Meridian-sealing Palm',
  icon,
  vfx: [{ ...battleFistVfx, attack: [goldenPalmVfx] }],
  type: 'martial',
  school: 'fist',
  role: 'protector',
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
      amount: { value: 0.12, stat: 'power' },
    },
    {
      kind: 'barrier',
      targetting: 'self',
      amount: { value: 0.3, stat: 'power' },
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: goldenMarrow,
      amount: { value: 1, stat: undefined },
    },
  ],
};

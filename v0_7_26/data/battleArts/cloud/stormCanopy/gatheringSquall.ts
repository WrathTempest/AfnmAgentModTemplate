import { cloudVfx } from '../../../vfx/techniques/cloud';
import { gatheringSquallVfx } from '../../../vfx/actions/gathering-squall';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/cloud/gatheringSquall.png';
import { stormCanopy } from './stormCanopy';

export const gatheringSquall: BattleArt = {
  name: 'Gathering Squall',
  icon,
  vfx: [{ ...cloudVfx, attack: [gatheringSquallVfx] }],
  type: 'martial',
  school: 'cloud',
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
      amount: { value: 0.393, stat: 'power' },
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: stormCanopy,
      amount: { value: 1, stat: undefined },
    },
  ],
};

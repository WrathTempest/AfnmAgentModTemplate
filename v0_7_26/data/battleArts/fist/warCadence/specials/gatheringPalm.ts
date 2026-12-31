import { battleFistVfx } from '../../../../vfx/techniques/battle-fist';
import { battleGatheringPalmVfx } from '../../../../vfx/actions/battle-gathering-palm';
import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/fist/gatheringPalm.png';
import { warCadence } from '../warCadence';
import { BATTLE_RANGE } from '../../../../../battle/rules';

export const gatheringPalm: BattleArt = {
  name: 'Gathering Palm',
  icon,
  vfx: [{ ...battleFistVfx, attack: [battleGatheringPalmVfx] }],
  type: 'special',
  school: 'fist',
  role: 'striker',
  targetting: {
    target: 'enemy',
    type: 'circle',
    center: 'self',
    range: 'close',
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: warCadence.name,
      amount: { value: 5, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'move',
      mode: 'pull',
      amount: { value: BATTLE_RANGE.close, stat: undefined },
    },
    {
      kind: 'damage',
      amount: { value: 0.751, stat: 'power' },
    },
    {
      kind: 'stun',
      duration: { value: 0.313, stat: undefined },
    },
  ],
};

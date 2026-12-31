import { bloodVfx } from '../../../vfx/techniques/blood';
import { sanguineNeedleVfx } from '../../../vfx/actions/sanguine-needle';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/blood/corruptingCut.png';
import { crimsonBurden } from './crimsonBurden';

export const corruptingCut: BattleArt = {
  name: 'Corrupting Cut',
  icon,
  vfx: [{ ...bloodVfx, attack: [sanguineNeedleVfx] }],
  type: 'martial',
  school: 'blood',
  role: 'enhancer',
  targetting: {
    target: 'enemy',
    range: 'close',
    count: 1,
    selection: 'closest',
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.5, stat: 'power' },
    },
    {
      kind: 'damageSelf',
      amount: { value: 0.02, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: crimsonBurden,
      amount: { value: 1, stat: undefined },
    },
  ],
};

import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/illusion/LucidStrike.png';
import focusIcon from '../../../../assets/techniques/illusion/CrystalSight.png';
import { illusionVfx } from '../../../vfx/techniques/illusion';
import { mirrorflowVfx } from '../../../vfx/actions/mirrorflow';
import { glassNeedleVfx } from '../../../vfx/actions/glass-needle';
import { resonantPrism } from './resonantPrism';
export const mirrorFocus: BattleBuff = {
  name: 'Mirror Focus',
  icon: focusIcon,
  canStack: false,
  unique: true,
  duration: { value: 3, stat: undefined },
  targetting: { target: 'self' },
  triggeredEffects: [
    {
      trigger: 'martialReleased',
      every: 2,
      vfx: [illusionVfx],
      effects: [
        { kind: 'martialResource', amount: { value: 1, stat: undefined } },
      ],
    },
  ],
};
export const reflectingTouch: BattleArt = {
  name: 'Reflecting Touch',
  icon,
  school: 'illusion',
  type: 'martial',
  role: 'enhancer',
  vfx: [{ ...illusionVfx, attack: [glassNeedleVfx], support: [mirrorflowVfx] }],
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      friends: {
        target: 'ally',
        range: 'far',
        count: 1,
        selection: 'random',
      },
    },
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    { kind: 'damage', amount: { value: 0.0325, stat: 'power' } },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: resonantPrism,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'createBuff',
      targetting: 'friends',
      buff: mirrorFocus,
      amount: { value: 1, stat: undefined },
    },
  ],
};

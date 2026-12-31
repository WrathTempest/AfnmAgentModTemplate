import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/illusion/veiledNeedle.png';
import resolveIcon from '../../../../assets/techniques/illusion/ShimmeringShell.png';
import { illusionVfx } from '../../../vfx/techniques/illusion';
import { brokenSightVfx } from '../../../vfx/actions/broken-sight';
import { veilFolds } from './veilFolds';

export const veiledResolve: BattleBuff = {
  name: 'Veiled Resolve',
  icon: resolveIcon,
  canStack: false,
  unique: true,
  duration: { value: 2, stat: undefined },
  stats: { damageReduction: { value: 5.03, stat: undefined } },
  targetting: { target: 'self' },
  triggeredEffects: [
    {
      trigger: 'directHitTaken',
      vfx: [illusionVfx],
      effects: [
        { kind: 'martialResource', amount: { value: 1, stat: undefined } },
        { kind: 'removeStatus', status: 'Veiled Resolve' },
      ],
    },
  ],
};

export const veiledNeedle: BattleArt = {
  name: 'Veiled Needle',
  icon,
  school: 'illusion',
  type: 'martial',
  role: 'protector',
  vfx: [
    { ...illusionVfx, attack: [brokenSightVfx], support: illusionVfx.support },
  ],
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      protected: {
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
    { kind: 'damage', amount: { value: 0.126, stat: 'power' } },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: veilFolds,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'createBuff',
      targetting: 'protected',
      buff: veiledResolve,
      amount: { value: 1, stat: undefined },
    },
  ],
};

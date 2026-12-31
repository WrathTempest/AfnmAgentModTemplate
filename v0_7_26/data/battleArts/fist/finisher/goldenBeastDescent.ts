import { battleFistVfx } from '../../../vfx/techniques/battle-fist';
import { goldenImpactVfx } from '../../../vfx/actions/golden-impact';
import { goldenGuardVfx } from '../../../vfx/actions/golden-guard';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fist/goldenBeastDescent.png';
import { BATTLE_RANGE } from '../../../../battle/rules';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
export const goldenBeastDescent: BattleArt = {
  name: 'Golden Beast Descent',
  icon,
  vfx: [
    {
      ...battleFistVfx,
      attack: [{ ...goldenImpactVfx, name: 'Golden Beast Descent', size: 90, count: 1 }],
      support: [goldenGuardVfx],
    },
  ],
  type: 'finisher',
  school: 'fist',
  role: 'striker',
  tracking: 'reacquire',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: { highest: 'power' },
    named: { shockwave: { target: 'enemy', type: 'circle', center: 'target', range: 'close' } },
  },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    { kind: 'move', mode: 'jumpToEnemy', amount: { value: BATTLE_RANGE.far, stat: undefined } },
    { kind: 'barrier', targetting: 'self', amount: { value: 1.5, stat: 'power' } },
    {
      kind: 'damage',
      amount: { value: 0.8, stat: 'power' },
      hits: { value: 5, stat: undefined },
      interval: 0.16,
      finalEffects: [
        { kind: 'damage', targetting: 'shockwave', amount: { value: 2, stat: 'power' } },
      ],
    },
  ],
};

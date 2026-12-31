import { nativeVfx } from '../../../vfx/techniques/native';
import { crushingImpactVfx } from '../../../vfx/actions/crushing-impact';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/monster/stampedingRuin.png';
import { BATTLE_RANGE } from '../../../../battle/rules';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';

export const stampedingRuin: BattleArt = {
  name: 'Stampeding Ruin',
  icon,
  vfx: [{ ...nativeVfx, attack: [crushingImpactVfx] }],
  type: 'finisher',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'backline',
    named: {
      chargePath: {
        target: 'enemy',
        type: 'line',
        center: 'self',
        range: 'far',
        width: 'touch',
      },
      nearbyEnemies: {
        target: 'enemy',
        type: 'circle',
        center: 'target',
        range: 'close',
      },
    },
  },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  condition: { kind: 'condition', condition: 'canJump == 1' },
  effects: [
    {
      kind: 'damage',
      targetting: 'chargePath',
      amount: { value: 1.5, stat: 'power' },
    },
    {
      kind: 'move',
      mode: 'jumpToEnemy',
      amount: { value: BATTLE_RANGE.far, stat: undefined },
    },
    {
      kind: 'damage',
      targetting: 'nearbyEnemies',
      amount: { value: 3, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'move',
      targetting: 'nearbyEnemies',
      mode: 'knockback',
      amount: { value: BATTLE_RANGE.touch, stat: undefined },
    },
  ],
};

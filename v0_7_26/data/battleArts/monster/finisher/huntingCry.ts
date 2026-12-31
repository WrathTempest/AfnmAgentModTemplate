import { nativeVfx } from '../../../vfx/techniques/native';
import { clearMeridiansVfx } from '../../../vfx/actions/clear-meridians';
import { pulseAttackSprite } from '../../../vfx/sprites/pulse-attack';
import { pulseSupportSprite } from '../../../vfx/sprites/pulse-support';
import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/monster/huntingCry.png';
import { quarryScent } from '../quarryScent/quarryScent';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';

export const hunted: BattleBuff = {
  name: 'Hunted',
  icon,
  canStack: false,
  unique: true,
  duration: { value: 8, stat: undefined },
  stats: { vulnerability: { value: 35, stat: undefined } },
};

export const huntingCryBuff: BattleBuff = {
  name: 'Hunting Cry',
  icon,

  canStack: false,
  unique: true,
  duration: { value: 8, stat: undefined },

  stats: {
    actionSpeed: { value: 35, stat: undefined },
  },
};

export const huntingCry: BattleArt = {
  name: 'Hunting Cry',
  icon,
  vfx: [
    {
      ...nativeVfx,
      attack: [
        { ...clearMeridiansVfx, delivery: 'impact', impact: pulseAttackSprite, count: 1, size: 60 },
      ],
      support: [{ ...clearMeridiansVfx, impact: pulseSupportSprite, count: 1, size: 60 }],
    },
  ],
  type: 'finisher',
  school: 'none',
  role: 'enhancer',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: { highest: { resource: quarryScent.name } },
    named: {
      nearbyFriends: {
        target: 'selfOrAlly',
        type: 'circle',
        center: 'self',
        range: 'close',
      },
    },
  },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    { kind: 'markTarget' },
    { kind: 'createBuff', buff: hunted, amount: { value: 1, stat: undefined } },
    {
      kind: 'createBuff',
      targetting: 'nearbyFriends',
      buff: huntingCryBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
};

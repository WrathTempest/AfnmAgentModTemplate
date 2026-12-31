import { nativeVfx } from '../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../vfx/actions/physical-strike';
import { clawRakeSprite } from '../../vfx/sprites/claw-rake';
import type { BattleArt } from '../../../types/battleArt';
import icon from '../../../assets/battleArts/monster/rakingClaw.png';
import { feralDrive } from './feralDrive/feralDrive';

export const rakingClaw: BattleArt = {
  name: 'Raking Claw',
  icon,
  vfx: [
    {
      ...nativeVfx,
      attack: [
        {
          ...physicalStrikeVfx,
          delivery: 'impact',
          material: undefined,
          impact: clawRakeSprite,
          count: 1,
          size: 32,
        },
      ],
    },
  ],
  type: 'martial',
  school: 'none',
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
      amount: { value: 0.45, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: feralDrive,
      amount: { value: 1, stat: undefined },
    },
  ],
};

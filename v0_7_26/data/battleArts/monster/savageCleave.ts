import { nativeVfx } from '../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../vfx/actions/physical-strike';
import { clawRakeSprite } from '../../vfx/sprites/claw-rake';
import type { BattleArt } from '../../../types/battleArt';
import icon from '../../../assets/battleArts/monster/savageCleave.png';
import { feralDrive } from './feralDrive/feralDrive';

export const savageCleave: BattleArt = {
  name: 'Savage Cleave',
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
          size: 65,
          impactSize: 65,
        },
      ],
    },
  ],
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'close',
    count: 1,
    selection: 'closest',
    named: {
      nearbyEnemies: {
        target: 'enemy',
        type: 'cone',
        center: 'target',
        angle: 90,
        range: 'close',
      },
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: feralDrive.name,
      amount: { value: 4, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'damage',
      targetting: 'nearbyEnemies',
      amount: { value: 1.27, stat: 'power' },
      damageType: 'normal',
    },
  ],
};

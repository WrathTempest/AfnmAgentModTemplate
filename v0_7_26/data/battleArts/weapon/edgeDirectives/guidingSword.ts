import { flyingSword } from '../../summons/flyingSword';
import { weaponVfx } from '../../../vfx/techniques/weapon';
import { flyingSwordVfx } from '../../../vfx/actions/flying-sword';
import { swordNurseryVfx } from '../../../vfx/actions/sword-nursery';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/weapon/guidingSword.png';
import { edgeDirectives } from './edgeDirectives';

export const guidingSword: BattleArt = {
  name: 'Guiding Sword',
  icon,
  vfx: [{ ...weaponVfx, attack: [flyingSwordVfx], support: [swordNurseryVfx] }],
  type: 'martial',
  school: 'weapon',
  role: 'summoner',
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
      amount: { value: 0.12, stat: 'power' },
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: edgeDirectives,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'summon',
      targetting: 'self',
      unit: flyingSword,
      amount: { value: 1, stat: undefined },
      maxActive: 8,
      endsOnSourceDefeat: true,
    },
  ],
};

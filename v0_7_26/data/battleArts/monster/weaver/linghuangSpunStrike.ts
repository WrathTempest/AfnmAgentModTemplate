import type { BattleArt } from '../../../../types/battleArt';
import spike from '../../../../assets/monster/techniques/attack7.png';
import { weaverLightThread } from '../buffs/weaverLightThread';
import { weaverShadowThread } from '../buffs/weaverShadowThread';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const linghuangSpunStrike: BattleArt = {
  name: 'Linghuang Spun Strike',
  icon: spike,
  type: 'martial',
  school: 'none',
  role: 'summoner',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.263, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: weaverLightThread,
      amount: { value: 1, stat: undefined },
      targetting: 'self',
    },
    {
      kind: 'createBuff',
      buff: weaverShadowThread,
      amount: { value: 1, stat: undefined },
      targetting: 'self',
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};

import type { BattleArt } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';
import { weaverLightThread } from '../buffs/weaverLightThread';
import { weaverShadowThread } from '../buffs/weaverShadowThread';
import { wovenShelter } from '../buffs/wovenShelter';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const linghuangWovenSanctuary: BattleArt = {
  name: 'Linghuang Woven Sanctuary',
  icon: shell,
  type: 'special',
  school: 'none',
  role: 'protector',
  targetting: {
    target: 'ally',
    type: 'circle',
    center: 'self',
    range: 'close',
  },
  effects: [
    { kind: 'heal', amount: { value: 0.277, stat: 'power' } },
    { kind: 'barrier', amount: { value: 0.259, stat: 'power' } },
    {
      kind: 'createBuff',
      buff: wovenShelter,
      amount: { value: 1, stat: undefined },
    },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  costs: [
    { resource: weaverLightThread.name, amount: { value: 4, stat: undefined } },
    {
      resource: weaverShadowThread.name,
      amount: { value: 4, stat: undefined },
    },
  ],
  cooldown: 0,
};

import type { BattleTreasureItem } from '../../../types/item';
import canopy from '../../../assets/item/battleTreasures/jadeCanopy-v2.png';
import { enlightenmentVfx } from '../../vfx/techniques/enlightenment';

export const jadeCanopy: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  name: 'Jade Canopy',
  description:
    'You can fit the carved tortoise in your palm. Six jade plates overlap across its shell.',
  icon: canopy,
  vfx: [enlightenmentVfx],
  colour: '#8cdeb0',
  stats: { damageReduction: { value: 10, stat: undefined } },
};

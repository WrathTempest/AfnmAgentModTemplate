import { ElixirItem } from '../../../../types';
import { getBreakthroughQi, getRealmQi } from '../../../../util/getMaxQi';
import nullithWoodIconAsset from '../../../../assets/item/elixir/NullithWood.png';

export const nullithWood: ElixirItem = {
  kind: 'elixir',
  qi: Math.max(
    Math.floor(getBreakthroughQi('worldShaping', 'Late') * 0.01),
    Math.floor(getRealmQi('worldShaping', 'Late') * 0.1),
  ),
  name: 'Nullith Wood',
  description:
    "A tiny tree that grows amongst shrooms and fungus. By absorbing the peculiar natures of qi rich fungus, the bark of this tree can be eaten directly for it's naturally processed qi. The bark can even be further enhanced through a skilled crafter's hands.",
  icon: nullithWoodIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};

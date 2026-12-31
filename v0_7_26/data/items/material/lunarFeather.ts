import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/LunarFeather.png';

export const lunarFeather: CraftingItem = {
  kind: 'material',
  name: 'Lunar Feather',
  description: `A highly sought out feather by collectors who are too foolish to know the treasure they possess. During the day this feather looks nothing more than a beautifully unique feather. But during the night even the faintest lunar rays passing through it's vane casts incandescent light everywhere. A cultivator will recognize this as a feather from the terrifying Huiren, who tries desperately to break free from the night and merge wholely with the full essence of celestial qi. Luckily for Linghe's residents, it is cursed to only be middling at it's opposing solar energies.`,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

import { CraftingItem } from '../../../../types';
import orphalisTubersIconAsset from '../../../../assets/item/material/OrphalisTubers.png';

export const orphalisTubers: CraftingItem = {
  kind: 'material',
  name: 'Orphalis Tubers',
  description:
    "Subterranean planted tuber herbs that thrive in death qi. Once used in a failed attempt to revitalize the Wasteland north of Shen Henda, hoping to restore the splendor of Dong Tiang's empire.",
  icon: orphalisTubersIconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'worldShaping',
};

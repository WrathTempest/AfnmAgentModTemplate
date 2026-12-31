import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/GossamerThreadCore.png';

export const gossamerThreadCore: CraftingItem = {
  kind: 'material',
  name: 'Gossamer Thread Core',
  description:
    'A dense spool of thread compressed from the glands of a Gossamer Linghuang. The strands are finer than any loom could reproduce, wound so tight the core feels solid to the touch. Light and shadow shift across its surface depending on the angle, hinting at the power of the beast that this was pulled from.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};

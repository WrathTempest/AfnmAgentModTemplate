import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/FractureResonanceCore.png';

export const fractureResonanceCore: CraftingItem = {
  kind: 'material',
  name: 'Fracture Resonance Core',
  description:
    'A crystal extracted from the deepest resonance chamber of a Fracture Shujing. It is cracked across three faces, but the cracks are filled with a harder crystalline regrowth that has fused them permanently. Why exactly such materials are found from the Shujing is unknown, but it is theorised that the intense qi pressure in the resonance chamber causes the core to fracture and regrow repeatedly until it reaches this state.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};

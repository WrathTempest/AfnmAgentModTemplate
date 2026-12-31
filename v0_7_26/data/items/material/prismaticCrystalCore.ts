import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/PrismaticCrystalCore.png';

export const prismaticCrystalCore: CraftingItem = {
  kind: 'material',
  name: 'Prismatic Crystal Core',
  description:
    'A growth extracted from the resonance chamber of a Prismatic Shujing. Six-sided and perfectly symmetrical, it splits any light that enters it into a full spectrum across its interior faces. The hum it produces is below hearing but felt clearly in the bones of the hand that holds it.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};

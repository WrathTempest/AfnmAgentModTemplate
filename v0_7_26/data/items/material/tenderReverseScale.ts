import { CraftingItem } from '../../../types';
import tenderReverseScaleIconAsset from '../../../assets/item/material/TenderReverseScale.png';

export const reverseScale: CraftingItem = {
  kind: 'material',
  name: 'Tender Reverse Scale',
  description:
    "The reverse scale cut from the body of a young dragon. Highly valued for the extremely concentrated medicinal properties and condensed qi that dragons are born with. As a dragon ages it's scale grows with them, distributing it's contents to stimulate growth or even mend deficiencies. An item that becomes more valuable the earlier it is 'acquired' and has been a topic of morality for centuries since it's boons were discovered by cultivators.",
  icon: tenderReverseScaleIconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
  valueTier: 6,
};

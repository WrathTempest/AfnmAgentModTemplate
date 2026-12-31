import { CraftingItem } from '../../../../types';
import icon from '../../../../assets/item/material/crystallineWeaselVine.png';

export const crystallineWeaselVine: CraftingItem = {
  kind: 'material',
  name: 'Crystalline Weasel Vine',
  description:
    "A beautifully ornate vine with intelligence no lesser than a wild beast. Named due to it's playful nature that reminds one of a tricky weasel, the vine will recoil when 'shy', or play tricks when sufficiently 'confident'. Cultivation has proved challenging, with extremely stringent requirements to prevent it from withering away, but the resulting product is valuable to alchemists and collectors alike.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'worldShaping',
};

import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  crystallineConduit,
  crystallineConduitPlus,
  crystallineConduitS,
} from '../../clothing/crystallineConduit';
import { orichalcumIngot } from '../../material/orichalcumIngot';
import { armourBlankMap } from '../../material/armourBlank';
import { resonantCrystalFragment } from '../../material/resonantCrystalFragment';

export const crystallineConduitRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...crystallineConduit,
    stacks: 1,
  },
  perfectItem: {
    ...crystallineConduitPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...crystallineConduitS,
    stacks: 1,
  },
  ingredients: [
    { item: armourBlankMap.pillarCreation, quantity: 1 },
    { item: resonantCrystalFragment, quantity: 1 },
    {
      item: orichalcumIngot,
      quantity: 3,
    },
  ],
  name: `${crystallineConduit.name} Recipe`,
  description: `A recipe for an ${crystallineConduit.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

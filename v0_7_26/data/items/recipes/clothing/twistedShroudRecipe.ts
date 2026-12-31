import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { twistedShroud, twistedShroudPlus, twistedShroudS } from '../../clothing/twistedShroud';
import { clothingBlankMap } from '../../material/clothingBlank';
import { twistedMatter } from '../../material/twistedMatter';
import { spiritCoreMap } from '../../material/spiritCore';
import { vividScaleShard } from '../../material/refinedMonsterParts';

export const twistedShroudRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...twistedShroud,
    stacks: 1,
  },
  perfectItem: {
    ...twistedShroudPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...twistedShroudS,
    stacks: 1,
  },
  ingredients: [
    { item: clothingBlankMap.lifeFlourishing, quantity: 1 },
    { item: twistedMatter, quantity: 6 },
    { item: vividScaleShard, quantity: 3 },
    { item: spiritCoreMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${twistedShroud.name} Recipe`,
  description: `A recipe for a ${twistedShroud.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
};

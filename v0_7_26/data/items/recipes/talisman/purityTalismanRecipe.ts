import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { congealedBloodDrop } from '../../material/congealedBloodDrop';
import { talismanBlankMap } from '../../material/talismanBlank';
import { bloodIron } from '../../material/iron';
import { purityTalismanIII, purityTalismanPlusIII } from '../../talisman/purityTalisman';

export const purityTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: purityTalismanIII,
  perfectItem: purityTalismanPlusIII,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: congealedBloodDrop,
      quantity: 1,
    },
    {
      item: talismanBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: bloodIron,
      quantity: 1,
    },
  ],
  name: 'Purity Talisman (III) Recipe',
  description: 'A recipe for a Purity Talisman (III), suitable for a Qi Condensation cultivator.',
  icon,
  stacks: 0,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const purityTalismanRecipes = [purityTalismanIIIRecipe];

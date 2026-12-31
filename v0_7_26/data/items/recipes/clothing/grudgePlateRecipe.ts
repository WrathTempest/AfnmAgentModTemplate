import { RecipeItem } from '../../../../types';
import { grudgePlate, grudgePlatePlus, grudgePlateS } from '../../clothing/grudgePlate';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { armourBlankMap } from '../../material/armourBlank';
import { twistedRemnant } from '../../tokens/twistedRemnant';
import { orichalcumIngot } from '../../material/orichalcumIngot';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import { spiritCoreMap } from '../../material/spiritCore';

export const grudgePlateRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...grudgePlate, stacks: 1 },
  perfectItem: { ...grudgePlatePlus, stacks: 1 },
  sublimeItem: { ...grudgePlateS, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    {
      item: armourBlankMap.pillarCreation,
      quantity: 1,
    },
    {
      item: twistedRemnant,
      quantity: 5,
    },
    {
      item: orichalcumIngot,
      quantity: 2,
    },
    {
      item: cosmicDroplet,
      quantity: 1,
    },
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: `${grudgePlate.name} Recipe`,
  description: `A recipe for a ${grudgePlate.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

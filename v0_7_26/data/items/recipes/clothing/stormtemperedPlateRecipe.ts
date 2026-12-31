import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  stormtemperedPlate,
  stormtemperedPlatePlus,
  stormtemperedPlateS,
} from '../../clothing/stormtemperedPlate';
import { armourBlankMap } from '../../material/armourBlank';
import { fractureResonanceCore } from '../../material/fractureResonanceCore';
import { vividScaleShard, vividClawEssence } from '../../material/refinedMonsterParts';

export const stormtemperedPlateRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: stormtemperedPlate,
  perfectItem: stormtemperedPlatePlus,
  sublimeItem: stormtemperedPlateS,
  ingredients: [
    { item: fractureResonanceCore, quantity: 1 },
    { item: vividScaleShard, quantity: 4 },
    { item: vividClawEssence, quantity: 3 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${stormtemperedPlate.name} Recipe`,
  description: `A recipe for a ${stormtemperedPlate.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

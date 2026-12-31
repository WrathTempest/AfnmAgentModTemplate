import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { bloodfistWraps, bloodfistWrapsPlus, bloodfistWrapsS } from '../../clothing/bloodfistWraps';
import { clothingBlankMap } from '../../material/clothingBlank';
import { vividHideEssence, vividBoneEssence } from '../../material/refinedMonsterParts';
import { veinweaveFlax } from '../../material/veinweaveFlax';

export const bloodfistWrapsRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: bloodfistWraps,
  perfectItem: bloodfistWrapsPlus,
  sublimeItem: bloodfistWrapsS,
  ingredients: [
    { item: vividHideEssence, quantity: 9 },
    { item: vividBoneEssence, quantity: 9 },
    { item: veinweaveFlax, quantity: 1 },
    { item: clothingBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${bloodfistWraps.name} Recipe`,
  description: `A recipe for a ${bloodfistWraps.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

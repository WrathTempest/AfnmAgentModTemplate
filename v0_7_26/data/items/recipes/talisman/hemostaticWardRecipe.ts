import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { memoryGland } from '../../material/memoryGland';
import { soulMarrow } from '../../material/soulMarrow';
import { vividHideEssence } from '../../material/refinedMonsterParts';
import { talismanBlankMap } from '../../material/talismanBlank';
import { hemostaticWard, hemostaticWardPlus, hemostaticWardS } from '../../talisman/hemostaticWard';

export const hemostaticWardRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: hemostaticWard,
  perfectItem: hemostaticWardPlus,
  sublimeItem: hemostaticWardS,
  ingredients: [
    { item: memoryGland, quantity: 1 },
    { item: soulMarrow, quantity: 3 },
    { item: vividHideEssence, quantity: 5 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${hemostaticWard.name} Recipe`,
  description: `A recipe for a ${hemostaticWard.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

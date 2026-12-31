import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { soulboneSliver } from '../../material/soulboneSliver';
import { vividFurEssence } from '../../material/refinedMonsterParts';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  soulboneKnuckleSeal,
  soulboneKnuckleSealPlus,
  soulboneKnuckleSealS,
} from '../../talisman/soulboneKnuckleSeal';

export const soulboneKnuckleSealRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: soulboneKnuckleSeal,
  perfectItem: soulboneKnuckleSealPlus,
  sublimeItem: soulboneKnuckleSealS,
  ingredients: [
    { item: soulboneSliver, quantity: 4 },
    { item: vividFurEssence, quantity: 5 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${soulboneKnuckleSeal.name} Recipe`,
  description: `A recipe for a ${soulboneKnuckleSeal.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

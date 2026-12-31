import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import {
  impactCondenserTalisman,
  impactCondenserTalismanPlus,
  impactCondenserTalismanS,
} from '../../talisman/impactCondenserTalisman';
import { qiVialVI } from '../../concoctions/qiVial';
import { realmbreakerCoreMap } from '../../material/realmbreakerCore';
import { vividScaleEssence } from '../../material/refinedMonsterParts';
import { talismanBlankMap } from '../../material/talismanBlank';

export const impactCondenserTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: impactCondenserTalisman,
  perfectItem: impactCondenserTalismanPlus,
  sublimeItem: impactCondenserTalismanS,
  ingredients: [
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
    { item: realmbreakerCoreMap.lifeFlourishing, quantity: 1 },
    { item: qiVialVI, quantity: 12 },
    { item: vividScaleEssence, quantity: 5 },
  ],
  name: `${impactCondenserTalisman.name} Recipe`,
  description: `A recipe for an ${impactCondenserTalisman.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

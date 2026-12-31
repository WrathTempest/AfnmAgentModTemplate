import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { dragonSinew } from '../../material/dragonSinew';
import {
  dragonsStormTalisman,
  dragonsStormTalismanPlus,
  dragonsStormTalismanS,
} from '../../talisman/dragonsStormTalisman';
import { vividFurEssence, vividScaleShard } from '../../material/refinedMonsterParts';
import { spiritCoreMap } from '../../material/spiritCore';
import { talismanBlankMap } from '../../material/talismanBlank';

export const dragonsStormTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...dragonsStormTalisman, stacks: 1 },
  perfectItem: { ...dragonsStormTalismanPlus, stacks: 1 },
  sublimeItem: { ...dragonsStormTalismanS, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    { item: dragonSinew, quantity: 1 },
    { item: vividFurEssence, quantity: 3 },
    { item: vividScaleShard, quantity: 5 },
    { item: spiritCoreMap.lifeFlourishing, quantity: 1 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${dragonsStormTalisman.name} Recipe`,
  description: `A recipe for a ${dragonsStormTalisman.name}, suitable for a Life Flourishing cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

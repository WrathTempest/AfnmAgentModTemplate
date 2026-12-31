import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  featherLoomSkiff,
  featherLoomSkiffPlus,
  featherLoomSkiffS,
} from '../../mount/featherLoomSkiff';
import { artefactBlankMap } from '../../material/artefactBlank';
import { ancientPlumeCore } from '../../material/ancientPlumeCore';
import { wovenShardCore } from '../../material/wovenShardCore';
import { vividFurEssence } from '../../material/refinedMonsterParts';

export const featherLoomSkiffRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: featherLoomSkiff,
  perfectItem: featherLoomSkiffPlus,
  sublimeItem: featherLoomSkiffS,
  ingredients: [
    { item: ancientPlumeCore, quantity: 1 },
    { item: wovenShardCore, quantity: 1 },
    { item: vividFurEssence, quantity: 5 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${featherLoomSkiff.name} Recipe`,
  description: `A recipe for a ${featherLoomSkiff.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'hard',
};

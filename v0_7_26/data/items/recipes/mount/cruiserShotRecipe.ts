import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { cruiserShot } from '../../mount/cruiserShot';
import { spiritCoreMap } from '../../material/spiritCore';
import { compressedZongshiIngot } from '../../material/zongshiIngot';
import { crushingEssenceCrystal } from '../../material/pressureEssenceCrystal';

export const cruiserShotRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...cruiserShot, stacks: 3 },
  perfectItem: { ...cruiserShot, stacks: 6 },
  ingredients: [
    {
      item: crushingEssenceCrystal,
      quantity: 3,
    },
    {
      item: compressedZongshiIngot,
      quantity: 12,
    },
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 3,
    },
  ],
  name: `${cruiserShot.name} Recipe`,
  description: `A recipe for ${cruiserShot.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};
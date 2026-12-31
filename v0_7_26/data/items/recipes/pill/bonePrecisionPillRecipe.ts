import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import { soulboneSliver } from '../../material/soulboneSliver';
import { vividBoneAsh } from '../../material/refinedMonsterParts';
import { livingSpiritGrass } from '../../material/spiritGrass';
import {
  bonePrecisionPillMap,
  bonePrecisionPillPlusMap,
  bonePrecisionPillSMap,
} from '../../pills/craftingPills/bonePrecisionPill';

export const bonePrecisionPillVIRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${bonePrecisionPillMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${bonePrecisionPillMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  baseItem: { ...bonePrecisionPillMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...bonePrecisionPillPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...bonePrecisionPillSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    { item: soulboneSliver, quantity: 2 },
    { item: vividBoneAsh, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

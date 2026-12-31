import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  resonantTempestGong,
  resonantTempestGongPlus,
  resonantTempestGongS,
} from '../../mount/resonantTempestGong';
import { artefactBlankMap } from '../../material/artefactBlank';
import { resonantCrystalCore } from '../../material/resonantCrystalCore';
import { spiritCoreMap } from '../../material/spiritCore';
import { coreZongshiIngot } from '../../material/zongshiIngot';

export const resonantTempestGongRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: resonantTempestGong,
  perfectItem: resonantTempestGongPlus,
  sublimeItem: resonantTempestGongS,
  ingredients: [
    { item: resonantCrystalCore, quantity: 1 },
    { item: coreZongshiIngot, quantity: 15 },
    { item: spiritCoreMap.lifeFlourishing, quantity: 3 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${resonantTempestGong.name} Recipe`,
  description: `A recipe for a ${resonantTempestGong.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

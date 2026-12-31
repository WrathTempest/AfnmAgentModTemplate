import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  voidPressureShard,
  voidPressureShardPlus,
  voidPressureShardS,
} from '../../artefacts/voidPressureShard';
import { artefactBlankMap } from '../../material/artefactBlank';
import { voidEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividScaleShard } from '../../material/refinedMonsterParts';

export const voidPressureShardRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: voidPressureShard,
  perfectItem: voidPressureShardPlus,
  sublimeItem: voidPressureShardS,
  ingredients: [
    { item: voidEssenceCrystal, quantity: 3 },
    { item: coreZongshiIngot, quantity: 5 },
    { item: vividScaleShard, quantity: 3 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${voidPressureShard.name} Recipe`,
  description: `A recipe for a ${voidPressureShard.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
};

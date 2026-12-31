import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  emergencyReservoirHarness,
  emergencyReservoirHarnessPlus,
  emergencyReservoirHarnessS,
} from '../../clothing/emergencyReservoirHarness';
import { qiVialVI } from '../../concoctions/qiVial';
import { armourBlankMap } from '../../material/armourBlank';
import { realmbreakerCoreMap } from '../../material/realmbreakerCore';
import { vividBone } from '../../material/bone';
import { vividScale } from '../../material/scale';

export const emergencyReservoirHarnessRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: emergencyReservoirHarness,
  perfectItem: emergencyReservoirHarnessPlus,
  sublimeItem: emergencyReservoirHarnessS,
  ingredients: [
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
    { item: realmbreakerCoreMap.lifeFlourishing, quantity: 1 },
    { item: qiVialVI, quantity: 18 },
    { item: vividScale, quantity: 20 },
    { item: vividBone, quantity: 10 },
  ],
  name: `${emergencyReservoirHarness.name} Recipe`,
  description: `A recipe for an ${emergencyReservoirHarness.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

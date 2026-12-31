import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import {
  heavensGuardianArray,
  heavensGuardianArrayPlus,
  heavensGuardianArrayS,
} from '../../artefacts/heavensGuardianArray';
import { realmbreakerCoreMap } from '../../material/realmbreakerCore';
import { orichalcumIngot } from '../../material/orichalcumIngot';
import { qiVialV } from '../../concoctions/qiVial';

export const heavensGuardianArrayRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: heavensGuardianArray,
  perfectItem: heavensGuardianArrayPlus,
  sublimeItem: heavensGuardianArrayS,
  ingredients: [
    { item: artefactBlankMap.pillarCreation, quantity: 1 },
    { item: realmbreakerCoreMap.pillarCreation, quantity: 1 },
    { item: qiVialV, quantity: 12 },
    { item: orichalcumIngot, quantity: 10 },
  ],
  name: `${heavensGuardianArray.name} Recipe`,
  description: `A recipe for a ${heavensGuardianArray.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

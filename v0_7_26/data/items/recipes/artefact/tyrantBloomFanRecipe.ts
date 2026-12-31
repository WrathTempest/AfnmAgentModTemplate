import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  tyrantBloomFan,
  tyrantBloomFanPlus,
  tyrantBloomFanS,
} from '../../artefacts/tyrantBloomFan';
import { artefactBlankMap } from '../../material/artefactBlank';
import { heartwoodPulp } from '../../material/heartwoodPulp';
import { memoryGland } from '../../material/memoryGland';
import { soulMarrow } from '../../material/soulMarrow';
import { vividBoneEssence } from '../../material/refinedMonsterParts';

export const tyrantBloomFanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: tyrantBloomFan,
  perfectItem: tyrantBloomFanPlus,
  sublimeItem: tyrantBloomFanS,
  ingredients: [
    { item: heartwoodPulp, quantity: 1 },
    { item: memoryGland, quantity: 1 },
    { item: soulMarrow, quantity: 3 },
    { item: vividBoneEssence, quantity: 5 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${tyrantBloomFan.name} Recipe`,
  description: `A recipe for a ${tyrantBloomFan.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  thornbloomArsenal,
  thornbloomArsenalPlus,
  thornbloomArsenalS,
} from '../../artefacts/thornthreadArsenal';
import { artefactBlankMap } from '../../material/artefactBlank';
import { monolithPrimeHeart } from '../../material/monolithPrimeHeart';
import { vividClawShard, vividBoneShard } from '../../material/refinedMonsterParts';

export const thornbloomArsenalRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: thornbloomArsenal,
  perfectItem: thornbloomArsenalPlus,
  sublimeItem: thornbloomArsenalS,
  ingredients: [
    { item: monolithPrimeHeart, quantity: 1 },
    { item: vividClawShard, quantity: 5 },
    { item: vividBoneShard, quantity: 3 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${thornbloomArsenal.name} Recipe`,
  description: `A recipe for a ${thornbloomArsenal.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

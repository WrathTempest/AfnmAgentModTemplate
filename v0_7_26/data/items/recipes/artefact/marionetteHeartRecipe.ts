import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  marionetteHeart,
  marionetteHeartPlus,
  marionetteHeartS,
} from '../../artefacts/marionetteHeart';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritSinew } from '../../material/spiritSinew';
import { vividClawShard } from '../../material/refinedMonsterParts';

export const marionetteHeartRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: marionetteHeart,
  perfectItem: marionetteHeartPlus,
  sublimeItem: marionetteHeartS,
  ingredients: [
    { item: spiritSinew, quantity: 4 },
    { item: vividClawShard, quantity: 5 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${marionetteHeart.name} Recipe`,
  description: `A recipe for a ${marionetteHeart.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

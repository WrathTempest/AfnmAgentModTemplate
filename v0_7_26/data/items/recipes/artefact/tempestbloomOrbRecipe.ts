import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  tempestbloomOrb,
  tempestbloomOrbPlus,
  tempestbloomOrbS,
} from '../../artefacts/tempestbloomOrb';
import { artefactBlankMap } from '../../material/artefactBlank';
import { vividScaleShard, vividClawShard } from '../../material/refinedMonsterParts';
import { firmamentSeed } from '../../material/firmamentSeed';

export const tempestbloomOrbRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: tempestbloomOrb,
  perfectItem: tempestbloomOrbPlus,
  sublimeItem: tempestbloomOrbS,
  ingredients: [
    { item: vividScaleShard, quantity: 9 },
    { item: vividClawShard, quantity: 9 },
    { item: firmamentSeed, quantity: 1 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${tempestbloomOrb.name} Recipe`,
  description: `A recipe for a ${tempestbloomOrb.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

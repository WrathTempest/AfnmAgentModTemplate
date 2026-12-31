import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  stormwardPrism,
  stormwardPrismPlus,
  stormwardPrismS,
} from '../../artefacts/stormwardPrism';
import { artefactBlankMap } from '../../material/artefactBlank';
import { fractureResonanceCore } from '../../material/fractureResonanceCore';
import { vividScaleShard } from '../../material/refinedMonsterParts';

export const stormwardPrismRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: stormwardPrism,
  perfectItem: stormwardPrismPlus,
  sublimeItem: stormwardPrismS,
  ingredients: [
    { item: fractureResonanceCore, quantity: 1 },
    { item: vividScaleShard, quantity: 5 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${stormwardPrism.name} Recipe`,
  description: `A recipe for a ${stormwardPrism.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

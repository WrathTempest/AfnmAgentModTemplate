import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { heavensOrrery, heavensOrreryPlus, heavensOrreryS } from '../../artefacts/heavensOrrery';
import { artefactBlankMap } from '../../material/artefactBlank';
import { hollowCoreFragment } from '../../material/hollowCoreFragment';
import { ossifiedMeridian } from '../../material/ossifiedMeridian';
import { deadQiCrystal } from '../../material/deadQiCrystal';
import { vividScaleEssence } from '../../material/refinedMonsterParts';

export const heavensOrreryRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: heavensOrrery,
  perfectItem: heavensOrreryPlus,
  sublimeItem: heavensOrreryS,
  ingredients: [
    { item: hollowCoreFragment, quantity: 1 },
    { item: ossifiedMeridian, quantity: 1 },
    { item: deadQiCrystal, quantity: 3 },
    { item: vividScaleEssence, quantity: 5 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${heavensOrrery.name} Recipe`,
  description: `A recipe for a ${heavensOrrery.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

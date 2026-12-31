import { RecipeItem } from '../../../../types';
import { yichanKama, yichanKamaPlus, yichanKamaS } from '../../artefacts/yichanKama';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { sigilOfTheCourt } from '../../material/fragmentOfTheCourt';
import { sigilOfTheRuler } from '../../material/fragmentOfTheRuler';
import { artefactBlankMap } from '../../material/artefactBlank';
import { vividClawEssence } from '../../material/refinedMonsterParts';

export const yichanKamaRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: yichanKama,
  perfectItem: yichanKamaPlus,
  sublimeItem: yichanKamaS,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    { item: sigilOfTheCourt, quantity: 3 },
    { item: vividClawEssence, quantity: 3 },
    { item: sigilOfTheRuler, quantity: 1 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${yichanKama.name} Recipe`,
  description: `A recipe for a ${yichanKama.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

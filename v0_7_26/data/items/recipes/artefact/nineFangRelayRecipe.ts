import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { nineFangRelay, nineFangRelayPlus, nineFangRelayS } from '../../artefacts/nineFangRelay';
import { qiVialVI } from '../../concoctions/qiVial';
import { artefactBlankMap } from '../../material/artefactBlank';
import { realmbreakerCoreMap } from '../../material/realmbreakerCore';
import { vividClawEssence } from '../../material/refinedMonsterParts';

export const nineFangRelayRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: nineFangRelay,
  perfectItem: nineFangRelayPlus,
  sublimeItem: nineFangRelayS,
  ingredients: [
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
    { item: realmbreakerCoreMap.lifeFlourishing, quantity: 1 },
    { item: qiVialVI, quantity: 24 },
    { item: vividClawEssence, quantity: 6 },
  ],
  name: `${nineFangRelay.name} Recipe`,
  description: `A recipe for a ${nineFangRelay.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

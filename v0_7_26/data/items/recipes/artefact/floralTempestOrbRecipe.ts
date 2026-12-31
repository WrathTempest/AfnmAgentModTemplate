import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  floralTempestOrb,
  floralTempestOrbPlus,
  floralTempestOrbS,
} from '../../artefacts/floralTempestOrb';
import { artefactBlankMap } from '../../material/artefactBlank';
import { petalOfDevastation } from '../../material/petalOfDevastation';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { spiritCoreMap } from '../../material/spiritCore';

export const floralTempestOrbRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: floralTempestOrb,
  perfectItem: floralTempestOrbPlus,
  sublimeItem: floralTempestOrbS,
  ingredients: [
    {
      item: petalOfDevastation,
      quantity: 1,
    },
    {
      item: pressureEssenceCrystal,
      quantity: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.coreFormation,
      quantity: 1,
    },
  ],
  name: `${floralTempestOrb.name} Recipe`,
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

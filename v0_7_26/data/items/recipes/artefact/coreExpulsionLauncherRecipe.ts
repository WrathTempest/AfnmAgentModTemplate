import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  coreExpulsionLauncher,
  coreExpulsionLauncherPlus,
  coreExpulsionLauncherS,
} from '../../artefacts/coreExpulsionLauncher';
import { artefactBlankMap } from '../../material/artefactBlank';
import { orichalcumIngot } from '../../material/orichalcumIngot';
import { resonantCrystalFragment } from '../../material/resonantCrystalFragment';
import { spiritCoreMap } from '../../material/spiritCore';

export const coreExpulsionLauncherRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: coreExpulsionLauncher,
  perfectItem: coreExpulsionLauncherPlus,
  sublimeItem: coreExpulsionLauncherS,
  ingredients: [
    {
      item: resonantCrystalFragment,
      quantity: 1,
    },
    {
      item: orichalcumIngot,
      quantity: 2,
    },
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: `${coreExpulsionLauncher.name} Recipe`,
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

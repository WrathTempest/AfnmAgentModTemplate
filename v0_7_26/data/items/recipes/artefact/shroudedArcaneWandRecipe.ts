import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  shroudedArcaneWand,
  shroudedArcaneWandPlus,
  shroudedArcaneWandS,
} from '../../artefacts/shroudedArcaneWand';
import { arcaneLilly } from '../../material/arcaneLilly';
import { artefactBlankMap } from '../../material/artefactBlank';
import { soulvine } from '../../material/soulvine';
import { spiritCoreMap } from '../../material/spiritCore';

export const shroudedArcaneWandRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: shroudedArcaneWand,
  perfectItem: shroudedArcaneWandPlus,
  sublimeItem: shroudedArcaneWandS,
  ingredients: [
    {
      item: arcaneLilly,
      quantity: 3,
    },
    {
      item: soulvine,
      quantity: 5,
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
  name: `${shroudedArcaneWand.name} Recipe`,
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

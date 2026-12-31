import { RecipeItem } from '../../../../types';
import { heavenflowTablet } from '../../combatConsumables/formationParts/heavenflowTablet';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { celestialBlossom } from '../../material/celestialBlossom';
import { voidLotus } from '../../material/voidLotus';
import { starryOrchid } from '../../material/starryOrchid';
import { artefactBlankMap } from '../../material/artefactBlank';

export const heavenflowTabletRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...heavenflowTablet, stacks: 3 },
  perfectItem: { ...heavenflowTablet, stacks: 5 },
  realmProgress: 'Early',
  difficulty: 'hard',
  ingredients: [
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.coreFormation,
      quantity: 1,
    },
    {
      item: pressureEssenceCrystal,
      quantity: 1,
    },
    {
      item: celestialBlossom,
      quantity: 2,
    },
    {
      item: voidLotus,
      quantity: 2,
    },
    {
      item: starryOrchid,
      quantity: 2,
    },
  ],
  name: 'Heavenflow Tablet Recipe',
  description: 'A recipe for a Heavenflow Tablet.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { dualitySphere, dualitySpherePlus, dualitySphereS } from '../../artefacts/dualitySphere';
import { arcaneLilly } from '../../material/arcaneLilly';
import { artefactBlankMap } from '../../material/artefactBlank';
import { dualityShard } from '../../material/dualityShard';
import { spiritCoreMap } from '../../material/spiritCore';

export const dualitySphereRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: dualitySphere,
  perfectItem: dualitySpherePlus,
  sublimeItem: dualitySphereS,
  ingredients: [
    {
      item: dualityShard,
      quantity: 1,
    },
    {
      item: arcaneLilly,
      quantity: 2,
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
  name: `${dualitySphere.name} Recipe`,
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

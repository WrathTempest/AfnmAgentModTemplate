import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { morphicBlade, morphicBladePlus, morphicBladeS } from '../../artefacts/morphicBlade';
import { artefactBlankMap } from '../../material/artefactBlank';
import { fluxForgedEssence } from '../../material/fluxForgedEssence';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { spiritCoreMap } from '../../material/spiritCore';

export const morphicBladeRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: morphicBlade,
  perfectItem: morphicBladePlus,
  sublimeItem: morphicBladeS,
  ingredients: [
    {
      item: fluxForgedEssence,
      quantity: 1,
    },
    {
      item: resonanceQuartz,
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
  name: `${morphicBlade.name} Recipe`,
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

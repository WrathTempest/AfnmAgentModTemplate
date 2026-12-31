import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { shatterstrike, shatterstrikePlus, shatterstrikeS } from '../../artefacts/shatterstrike';
import { artefactBlankMap } from '../../material/artefactBlank';
import { orichalcumIngot } from '../../material/orichalcumIngot';
import { spiritCoreMap } from '../../material/spiritCore';
import { whisperfrost } from '../../material/whisperfrost';

export const shatterstrikeRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: shatterstrike,
  perfectItem: shatterstrikePlus,
  sublimeItem: shatterstrikeS,
  ingredients: [
    {
      item: whisperfrost,
      quantity: 1,
    },
    {
      item: orichalcumIngot,
      quantity: 5,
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
  name: `${shatterstrike.name} Recipe`,
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

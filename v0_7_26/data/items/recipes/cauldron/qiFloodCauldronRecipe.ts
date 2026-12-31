import { RecipeItem } from '../../../../types';
import {
  qiFloodCauldron,
  qiFloodCauldronPlus,
  qiFloodCauldronS,
} from '../../cauldron/qiFloodCauldron';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { twistedRemnant } from '../../tokens/twistedRemnant';
import { spiritCoreMap } from '../../material/spiritCore';
import { verdantSpringFlax } from '../../material/verdantSpringFlax';
import { compressedZongshiIngot } from '../../material/zongshiIngot';
import { orichalcumShard } from '../../material/orichalcumShard';

export const qiFloodCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...qiFloodCauldron, stacks: 1 },
  perfectItem: { ...qiFloodCauldronPlus, stacks: 1 },
  sublimeItem: { ...qiFloodCauldronS, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    {
      item: twistedRemnant,
      quantity: 8,
    },
    {
      item: compressedZongshiIngot,
      quantity: 5,
    },
    {
      item: orichalcumShard,
      quantity: 2,
    },
    {
      item: verdantSpringFlax,
      quantity: 2,
    },
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: `${qiFloodCauldron.name} Recipe`,
  description: `A recipe for a ${qiFloodCauldron.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

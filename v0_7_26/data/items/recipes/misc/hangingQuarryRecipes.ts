import type { RecipeItem } from '../../../../types/item';
import { alchemicalDust } from '../../treasure/alchemicalDust';
import { marbledBone } from '../../material/bone';
import { quarrySupportShoe, quarryExtractionCollar } from '../../treasure/hangingQuarryTools';
import { twinBoughShard } from '../../pillarShards/pc/channelling/jadeMine/twinBoughShard';

export const quarrySupportShoeRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Quarry Support Shoe Recipe',
  description:
    'A section drawing marks the curve of the crystal and the bedding beneath its support. Fine lines show where to shape the lining before tightening the saddle.',
  icon: quarrySupportShoe.icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  baseItem: alchemicalDust,
  perfectItem: alchemicalDust,
  sublimeItem: quarrySupportShoe,
  displaySublime: true,
  ingredients: [{ item: marbledBone, quantity: 1 }],
  hideFromCompendium: true,
  disableInstantCraft: true,
  perfectionEffectOverride: 'none',
};

export const quarryExtractionCollarRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Quarry Extraction Collar Recipe',
  description:
    'The drawing places two lifting bands beneath the branches of a crystal. Both eyes must sit at the same height to keep its narrow stem upright.',
  icon: quarryExtractionCollar.icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  baseItem: alchemicalDust,
  perfectItem: alchemicalDust,
  sublimeItem: quarryExtractionCollar,
  displaySublime: true,
  ingredients: [{ item: marbledBone, quantity: 2 }],
  hideFromCompendium: true,
  disableInstantCraft: true,
  perfectionEffectOverride: 'none',
};

export const twinBoughExtractionRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Twin Bough Extraction',
  description:
    'A narrow cutting groove follows the base of the branching shard. The marked sequence keeps both arms fed while the last mineral connections are removed.',
  icon: twinBoughShard.icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  baseItem: alchemicalDust,
  perfectItem: alchemicalDust,
  sublimeItem: twinBoughShard,
  displaySublime: true,
  ingredients: [{ item: marbledBone, quantity: 1 }],
  hideFromCompendium: true,
  disableInstantCraft: true,
  perfectionEffectOverride: 'none',
};

export const hangingQuarryRecipes = [
  quarrySupportShoeRecipe,
  quarryExtractionCollarRecipe,
  twinBoughExtractionRecipe,
];

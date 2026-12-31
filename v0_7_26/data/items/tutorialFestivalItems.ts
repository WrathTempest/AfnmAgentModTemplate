import type { CombatItem, CraftingItem, Item, RecipeItem, TokenItem } from '../../types/item';
import { tutorialComplete } from '../quests/questFlags';
import carvingIcon from '../../assets/item/tokens/heavenlyCarving.png';
import copperIcon from '../../assets/item/material/deepCopper.png';
import dumplingIcon from '../../assets/item/misc/glazedFestivalDumpling.png';
import doughIcon from '../../assets/item/material/festivalDumplingDough.png';
import recipeIcon from '../../assets/item/recipe/pillRecipe.png';

export const heavenlyCarving: TokenItem = {
  kind: 'token',
  name: 'Heavenly Carving',
  icon: carvingIcon,
  description:
    'A small wooden carving of Lu Bu Lin beneath an arch of stars. Gold paint fills the grooves of his robe, and a red cord passes through the top.',
  realm: 'mundane',
  rarity: 'mundane',
  stacks: 1,
};

export const festivalCopper: CraftingItem = {
  kind: 'material',
  name: 'Old Copper Lump',
  icon: copperIcon,
  description:
    'A heavy copper lump that used to be a decorative shrine masterpiece. A trader could melt it down for the raw metal.',
  realm: 'mundane',
  rarity: 'mundane',
  stacks: 1,
  valueTier: 30,
};

export const festivalIngredients: CraftingItem = {
  kind: 'material',
  name: 'Festival Dumpling Ingredients',
  icon: doughIcon,
  description:
    'A covered bowl of dough and sweet filling, with a small packet of the white Lu Bu Lin seasoning. The seasoning dissolves into a glaze for the cooked dumplings.',
  realm: 'mundane',
  rarity: 'mundane',
  stacks: 1,
  valueTier: 0,
};

export const festivalDumpling: CombatItem = {
  kind: 'consumable',
  name: 'Glazed Festival Dumpling',
  icon: dumplingIcon,
  description:
    'A warm dumpling brushed with a glistening glaze of Lu Bu Lin seasoning. The sweet coating leaves a faint tingle on your tongue.',
  realm: 'mundane',
  rarity: 'mundane',
  stacks: 1,
  effects: [
    {
      kind: 'heal',
      amount: { value: 150, stat: undefined },
      targeting: 'self',
    },
  ],
};

export const perfectFestivalDumpling: CombatItem = {
  ...festivalDumpling,
  name: 'Perfect Glazed Festival Dumpling',
  rarity: 'qitouched',
  effects: [
    {
      kind: 'heal',
      amount: { value: 300, stat: undefined },
      targeting: 'self',
    },
  ],
};

export const festivalDumplingRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Glazed Festival Dumpling Recipe',
  icon: recipeIcon,
  description:
    'Instructions for filling, cooking and glazing a festival dumpling in a small furnace.',
  realm: 'mundane',
  realmProgress: 'Late',
  rarity: 'mundane',
  stacks: 1,
  difficulty: 'veryhard+',
  disableInstantCraft: true,
  instantCraftUnlockFlag: tutorialComplete,
  baseDaysOverrideAfterFlag: { flag: tutorialComplete, value: 1 },
  perfectionEffectOverride: 'none',
  baseItem: festivalDumpling,
  perfectItem: perfectFestivalDumpling,
  ingredients: [{ item: festivalIngredients, quantity: 1 }],
};

export const tutorialFestivalItems: Item[] = [
  heavenlyCarving,
  festivalCopper,
  festivalIngredients,
  festivalDumpling,
  perfectFestivalDumpling,
];

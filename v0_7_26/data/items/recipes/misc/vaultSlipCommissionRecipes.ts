import type { RecipeItem } from '../../../../types/item';
import talismanRecipeIcon from '../../../../assets/item/recipe/talismanRecipe.png';
import artefactRecipeIcon from '../../../../assets/item/recipe/artefactRecipe.png';
import materialRecipeIcon from '../../../../assets/item/recipe/materialRecipe.png';
import { remembranceOfBlossomI } from '../../material/remembrance';
import { coldIron } from '../../material/iron';
import { talismanBlankMap } from '../../material/talismanBlank';
import { livingMeteor } from '../../material/livingMeteor';
import { resonatingSilver } from '../../material/resonatingSilver';
import { artefactBlankMap } from '../../material/artefactBlank';
import { fallenStarshard } from '../../material/fallenStarshard';
import { crystallizedQi } from '../../material/crystallizedQi';
import { yinyingGlobule } from '../../material/yinyingGlobule';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { zongshiIngot } from '../../material/zongshiIngot';
import { mountainCoreStone } from '../../material/mountainCoreStone';
import { orichalcumIngot } from '../../material/orichalcumIngot';
import {
  blurredBlossomPlate,
  blossomMemoryPlate,
  unstableMeteorCage,
  boundMeteorCage,
  cloudedStarLens,
  starfallSurveyLens,
  leakingYinyingVessel,
  sealedYinyingVessel,
  measuredYinyingVessel,
  fracturedWardAnchor,
  trueWardAnchor,
  harmonisedWardAnchor,
} from '../../treasure/vaultSlipCommissionResults';

export const blossomMemoryPlateRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Blossom Memory Plate Commission Recipe',
  description:
    'Instructions for fixing a rare Blossom technique impression into a lasting iron plate for the sect archive.',
  icon: talismanRecipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard',
  perfectionEffectOverride: 'none',
  baseItem: blurredBlossomPlate,
  perfectItem: blossomMemoryPlate,
  ingredients: [
    { item: remembranceOfBlossomI, quantity: 1 },
    { item: coldIron, quantity: 1 },
    { item: talismanBlankMap.bodyForging, quantity: 1 },
  ],
  hideFromCompendium: true,
  startingStability: 30,
  complexityMultiplier: 0.7,
};

export const livingMeteorCageRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Living Meteor Cage Commission Recipe',
  description:
    'Instructions for closing a resonating silver frame around a moving fragment of Living Meteor.',
  icon: artefactRecipeIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  perfectionEffectOverride: 'none',
  baseItem: unstableMeteorCage,
  perfectItem: boundMeteorCage,
  ingredients: [
    { item: livingMeteor, quantity: 1 },
    { item: resonatingSilver, quantity: 1 },
    { item: artefactBlankMap.meridianOpening, quantity: 1 },
  ],
  hideFromCompendium: true,
  startingStability: 30,
  complexityMultiplier: 0.7,
};

export const starfallSurveyLensRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Starfall Survey Lens Commission Recipe',
  description:
    'Instructions for setting a Fallen Starshard into a crystal lens that shows the direction of its pull.',
  icon: artefactRecipeIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  perfectionEffectOverride: 'none',
  baseItem: cloudedStarLens,
  perfectItem: starfallSurveyLens,
  ingredients: [
    { item: fallenStarshard, quantity: 1 },
    { item: crystallizedQi, quantity: 2 },
    { item: artefactBlankMap.qiCondensation, quantity: 1 },
  ],
  hideFromCompendium: true,
  startingStability: 30,
  complexityMultiplier: 0.7,
};

export const yinyingVesselRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Yinying Vessel Commission Recipe',
  description:
    'Instructions for sealing a Yinying Globule behind metal channels that reveal its pressure without opening the vessel.',
  icon: materialRecipeIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  perfectionEffectOverride: 'none',
  baseItem: leakingYinyingVessel,
  perfectItem: sealedYinyingVessel,
  sublimeItem: measuredYinyingVessel,
  ingredients: [
    { item: yinyingGlobule, quantity: 1 },
    { item: resonanceQuartz, quantity: 1 },
    { item: zongshiIngot, quantity: 1 },
  ],
  hideFromCompendium: true,
  startingStability: 30,
  complexityMultiplier: 0.7,
};

export const mountainWardAnchorRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Mountain Ward Anchor Commission Recipe',
  description:
    'Instructions for cutting continuous formation channels through a Mountain Core Stone and binding them with orichalcum.',
  icon: artefactRecipeIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
  perfectionEffectOverride: 'none',
  baseItem: fracturedWardAnchor,
  perfectItem: trueWardAnchor,
  sublimeItem: harmonisedWardAnchor,
  ingredients: [
    { item: mountainCoreStone, quantity: 1 },
    { item: orichalcumIngot, quantity: 2 },
  ],
  hideFromCompendium: true,
  startingStability: 30,
  complexityMultiplier: 0.7,
};

export const vaultSlipCommissionRecipes: RecipeItem[] = [
  blossomMemoryPlateRecipe,
  livingMeteorCageRecipe,
  starfallSurveyLensRecipe,
  yinyingVesselRecipe,
  mountainWardAnchorRecipe,
];

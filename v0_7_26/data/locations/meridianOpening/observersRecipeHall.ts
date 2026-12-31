import { retreatingCraneFigurineRecipes } from '../../items/battleTreasures/retreatingCraneFigurine';

import { RecipeLibraryBuilding } from '../../../types';
import { observerRecipes } from '../../flags/guildFlags';
import { qitherDaggerRecipe } from '../../items/recipes/artefact/qitherDaggerRecipe';
import {
  remnantSaberIIIRecipe,
  remnantSaberIVRecipe,
  remnantSaberRecipe,
} from '../../items/recipes/artefact/remnantSaberRecipe';
import { qiFloodCauldronRecipe } from '../../items/recipes/cauldron/qiFloodCauldronRecipe';
import {
  remnantWillCauldronIIIRecipe,
  remnantWillCauldronIVRecipe,
  remnantWillCauldronRecipe,
} from '../../items/recipes/cauldron/remnantWillCauldronRecipe';
import { ebbguardVestmentRecipe } from '../../items/recipes/clothing/ebbguardVestmentRecipe';
import { grudgePlateRecipe } from '../../items/recipes/clothing/grudgePlateRecipe';
import {
  remnantPlateIIIRecipe,
  remnantPlateIVRecipe,
  remnantPlateRecipe,
} from '../../items/recipes/clothing/remnantPlateRecipe';
import {
  skydrawnRemnantIIIRecipe,
  skydrawnRemnantIVRecipe,
  skydrawnRemnantRecipe,
} from '../../items/recipes/clothing/skydrawnRemnantRecipe';
import {
  wovenRemnantIIIRecipe,
  wovenRemnantIVRecipe,
  wovenRemnantRecipe,
} from '../../items/recipes/clothing/wovenRemnantRecipe';
import {
  observerCruiserRecipe,
  observerDinghyRecipe,
  observerShipRecipe,
  observerSkiffRecipe,
} from '../../items/recipes/mount/observerMountRecipes';
import { cruiserShotRecipe } from '../../items/recipes/mount/cruiserShotRecipe';
import { elixirVIRecipe } from '../../items/recipes/misc/elixirRecipe';

export const observersRecipeHall: RecipeLibraryBuilding = {
  kind: 'recipe',
  disabled: `${observerRecipes} < 1`,
  recipePool: {
    mundane: [],
    bodyForging: [],
    meridianOpening: [
      ...[...retreatingCraneFigurineRecipes]
        .filter((recipe) => recipe.realm === 'meridianOpening')
        .map((recipe) => recipe.name),
      remnantWillCauldronRecipe.name,
      skydrawnRemnantRecipe.name,
      wovenRemnantRecipe.name,
      remnantPlateRecipe.name,
      remnantSaberRecipe.name,
      observerSkiffRecipe.name,
    ],
    qiCondensation: [
      ...[...retreatingCraneFigurineRecipes]
        .filter((recipe) => recipe.realm === 'qiCondensation')
        .map((recipe) => recipe.name),
      remnantWillCauldronIIIRecipe.name,
      skydrawnRemnantIIIRecipe.name,
      wovenRemnantIIIRecipe.name,
      remnantPlateIIIRecipe.name,
      remnantSaberIIIRecipe.name,
      observerDinghyRecipe.name,
    ],
    coreFormation: [
      ...[...retreatingCraneFigurineRecipes]
        .filter((recipe) => recipe.realm === 'coreFormation')
        .map((recipe) => recipe.name),
      remnantWillCauldronIVRecipe.name,
      skydrawnRemnantIVRecipe.name,
      wovenRemnantIVRecipe.name,
      remnantPlateIVRecipe.name,
      remnantSaberIVRecipe.name,
      observerShipRecipe.name,
    ],
    pillarCreation: [
      ...[...retreatingCraneFigurineRecipes]
        .filter((recipe) => recipe.realm === 'pillarCreation')
        .map((recipe) => recipe.name),
      qitherDaggerRecipe.name,
      qiFloodCauldronRecipe.name,
      grudgePlateRecipe.name,
      ebbguardVestmentRecipe.name,
      observerCruiserRecipe.name,
      cruiserShotRecipe.name,
    ],
    lifeFlourishing: [
      ...[...retreatingCraneFigurineRecipes]
        .filter((recipe) => recipe.realm === 'lifeFlourishing')
        .map((recipe) => recipe.name),
      elixirVIRecipe.name,
    ],
    worldShaping: [],
    innerGenesis: [],
    soulAscension: [],
  },
};

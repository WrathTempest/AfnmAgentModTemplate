// Placement rewards for the yearly open bracket at the Shen Henda arena. The festivals honour one
// progenitor each and pay in that school's crystals and regalia (see festivalRewards.ts); the arena
// runs every school at once, so it pays in things any build wants, and keeps its own two prizes
// for the deep end of the ladder.
//
// The ladder, shaped like the festivals': reach the top 8 for a spirit-stone purse and enhancement
// dust; the top 4 adds a Condensed Qi Elixir; the top 2 adds both pieces of the arena's own gear,
// the Stillwater Mirror and the Thunderpeal Gong; and the champion earns the recipe for each plus,
// at Core Formation, a Tempered Marrow Drop. Purse and dust scale 1 / 2 / 3 / 5 up the rungs.
//
// The gear and its recipes are cast for the Qi Condensation and Core Formation brackets only, so
// the two lower brackets pay in stones, dust and elixir alone.
//
// The bench card run on the same day has its own ladder at the foot of this file.
//
// Every prize resolves from its own definition, so this data cannot drift from the items.

import { Realm } from '../../types/realm';
import { CauldronItem, ItemDesc, RecipeItem } from '../../types/item';
import { TournamentRewardTier } from '../../types/event';
import { getNumericReward } from '../../util/getNumericReward';
import { enhancementDust } from '../items/technique/dust';
import { condensedQiElixirMap } from '../items/elixir/condensedQiElixir';
import { temperedMarrow } from '../items/material/temperedMarrow';
import { stillwaterMirrorMap } from '../items/artefacts/stillwaterMirror';
import { stillwaterMirrorRecipeMap } from '../items/recipes/artefact/stillwaterMirrorRecipes';
import { thunderpealGongMap } from '../items/mount/thunderpealGong';
import { thunderpealGongRecipeMap } from '../items/recipes/mount/thunderpealGongRecipes';
import { flameOfTheAzureDepthsIV } from '../items/flames/flameOfTheAzureDepths';
import {
  sealedVesselCauldron,
  sealedVesselCauldronIV,
} from '../items/cauldron/sealedVesselCauldron';
import {
  sealedVesselCauldronIVRecipe,
  sealedVesselCauldronRecipe,
} from '../items/recipes/cauldron/sealedVesselCauldronRecipe';

/**
 * Base spirit-stone purse, realm-scaled. Kept equal to the arena's entry fee (three times a
 * festival's), so the top-eight rung refunds the gate exactly and every rung above it is profit.
 */
const STONE_BASE = 3000;

/** Dust per rung, at three times the festival rate to match the gate. */
const DUST_PER_MULT = 6;

/** Elixirs from the top four up, likewise tripled. */
const ELIXIRS = 3;

/** The rungs: the worst rank that still earns them, the purse multiplier, and the one-off unlocks. */
const TIER_DEFS: {
  placementMin: number;
  mult: number;
  elixir?: boolean;
  gear?: boolean;
  recipes?: boolean;
}[] = [
  { placementMin: 8, mult: 1 },
  { placementMin: 4, mult: 2, elixir: true },
  // Every rung the placement clears is paid, so the gear sits on this rung alone. Repeating it
  // on the champion's rung handed the winner a second mirror and a second gong.
  { placementMin: 2, mult: 3, elixir: true, gear: true },
  { placementMin: 1, mult: 5, elixir: true, recipes: true },
];

export const arenaRewards = (realm: Realm): TournamentRewardTier[] => {
  const mirror = stillwaterMirrorMap[realm];
  const mirrorRecipe = stillwaterMirrorRecipeMap[realm];
  const gong = thunderpealGongMap[realm];
  const gongRecipe = thunderpealGongRecipeMap[realm];

  return TIER_DEFS.map((def) => {
    const items: ItemDesc[] = [{ name: enhancementDust.name, stacks: def.mult * DUST_PER_MULT }];
    if (def.elixir) items.push({ name: condensedQiElixirMap[realm].name, stacks: ELIXIRS });
    if (def.gear) {
      if (mirror) items.push({ name: mirror.name, stacks: 1 });
      if (gong) items.push({ name: gong.name, stacks: 1 });
    }
    if (def.recipes) {
      if (mirrorRecipe) items.push({ name: mirrorRecipe.name, stacks: 1 });
      if (gongRecipe) items.push({ name: gongRecipe.name, stacks: 1 });
      // The auction house only releases these against a Core Formation win, and each pill refined
      // from one costs a whole drop, so a career of wins is exactly what fills the shared
      // body-refinement cap.
      if (realm === 'coreFormation') items.push({ name: temperedMarrow.name, stacks: 1 });
    }
    return {
      placementMin: def.placementMin,
      money: getNumericReward(STONE_BASE, realm, 'Early') * def.mult,
      items,
    };
  });
};

/**
 * The bench card's ladder, run on the same day and for the same gate as the open bracket.
 *
 * It pays the same purse and the same elixirs, and swaps the arena's fighting gear for the
 * prize the Azure Dragon Sect put up: the Sealed Vessel Cauldron from the top two, its recipe
 * for the champion, and the Flame of the Azure Depths for a Core Formation champion alone.
 * The cauldron is cast at Qi Condensation and Core Formation, which is why those are the two
 * realms the bench card runs at.
 */
const BENCH_TIER_DEFS: {
  placementMin: number;
  mult: number;
  elixir?: boolean;
  cauldron?: boolean;
  champion?: boolean;
}[] = [
  { placementMin: 8, mult: 1 },
  { placementMin: 4, mult: 2, elixir: true },
  { placementMin: 2, mult: 3, elixir: true, cauldron: true },
  { placementMin: 1, mult: 5, elixir: true, champion: true },
];

const benchCauldrons: Partial<Record<Realm, CauldronItem>> = {
  qiCondensation: sealedVesselCauldron,
  coreFormation: sealedVesselCauldronIV,
};

const benchCauldronRecipes: Partial<Record<Realm, RecipeItem>> = {
  qiCondensation: sealedVesselCauldronRecipe,
  coreFormation: sealedVesselCauldronIVRecipe,
};

export const arenaBenchRewards = (realm: Realm): TournamentRewardTier[] => {
  const cauldron = benchCauldrons[realm];
  const cauldronRecipe = benchCauldronRecipes[realm];

  return BENCH_TIER_DEFS.map((def) => {
    const items: ItemDesc[] = [];
    if (def.elixir) items.push({ name: condensedQiElixirMap[realm].name, stacks: ELIXIRS });
    if (def.cauldron && cauldron) items.push({ name: cauldron.name, stacks: 1 });
    if (def.champion) {
      if (cauldronRecipe) items.push({ name: cauldronRecipe.name, stacks: 1 });
      // The sect brought one flame and hands it to one crafter, at the deepest realm the card
      // runs at. Nothing below Core Formation pays it out.
      if (realm === 'coreFormation') items.push({ name: flameOfTheAzureDepthsIV.name, stacks: 1 });
    }
    return {
      placementMin: def.placementMin,
      money: getNumericReward(STONE_BASE, realm, 'Early') * def.mult,
      items,
    };
  });
};

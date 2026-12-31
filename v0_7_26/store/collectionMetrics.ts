import { trophies } from '../data/items/trophies/trophies';
import type { UnknownAction } from '@reduxjs/toolkit';
import type { LocationHerbFieldState } from '../types/reduxState';
import { updateHerbField } from './slices/herbFieldSlice';
import type { RootState } from './index';
import { getHerbsGrown } from './batchState';
import { addMetric, maxMetric } from '../util/playerMetrics';
import { initCrafting, setCraftResult } from './slices/crafting/craftingSlice';
import { addGuildAcceptedQuest, addGuildAcceptedPromotionQuest } from './slices/guildSlice';

const trophyNames = new Set(trophies.map((trophy) => trophy.name));

function recordTrophies(before: RootState['inventory'], after: RootState['inventory']) {
  if (before.items === after.items) return;
  for (const item of after.items) {
    if (!trophyNames.has(item.name)) continue;
    if (before.items.some((held) => held.name === item.name)) continue;
    if (before.storage?.some((held) => held.name === item.name)) continue;
    maxMetric('trophiesEarned/' + item.name);
  }
}

function recordDiscoveries<T>(
  before: readonly T[] | undefined,
  after: readonly T[],
  name: (entry: T) => string,
  group: string,
) {
  if (after.length <= (before?.length ?? 0)) return;
  const known = new Set(before?.map(name));
  for (const entry of after) {
    const key = name(entry);
    if (known.has(key)) continue;
    addMetric(group + '/' + key);
    known.add(key);
  }
}

function countGardenEntries(
  grid: LocationHerbFieldState['cropGrid'],
  counts: Map<string, number>,
  delta: number,
) {
  for (const tile of grid ?? []) {
    const key = tile.crop
      ? 'gardenCropsPlanted/' + tile.crop.cropRef.itemName
      : tile.device && 'gardenDevicesPlaced/' + tile.device.item.name;
    if (key) counts.set(key, (counts.get(key) ?? 0) + delta);
  }
}

export function recordCollectionMetrics(
  before: RootState,
  after: RootState,
  action: UnknownAction,
) {
  if (before.herbField !== after.herbField) {
    for (const [name, count] of getHerbsGrown(action) ?? []) addMetric('herbsGrown/' + name, count);
    if (updateHerbField.match(action) && action.payload.data.cropGrid) {
      const { location } = action.payload;
      const counts = new Map<string, number>();
      countGardenEntries(before.herbField.locations[location]?.cropGrid, counts, -1);
      countGardenEntries(after.herbField.locations[location]?.cropGrid, counts, 1);
      for (const [key, delta] of counts) {
        if (delta > 0) addMetric(key, delta);
      }
    }
  }
  const favourChange = after.inventory.favour - before.inventory.favour;
  if (favourChange > 0) addMetric('sectFavourEarned', favourChange);
  if (favourChange < 0) addMetric('sectFavourSpent', -favourChange);
  if (favourChange !== 0) maxMetric('highestSectFavourBalance', after.inventory.favour);
  const previousReputation = before.player.player.reputation;
  const reputation = after.player.player.reputation;
  if (reputation !== previousReputation) {
    for (const [faction, value] of Object.entries(reputation ?? {})) {
      const change = value - (previousReputation?.[faction] ?? 0);
      if (change > 0) {
        addMetric('factionReputationEarned/' + faction, change);
        maxMetric('highestFactionReputation/' + faction, value);
      }
      if (change < 0) addMetric('factionReputationLost/' + faction, -change);
    }
  }
  if (before.inventory.recipes !== after.inventory.recipes)
    recordDiscoveries(
      before.inventory.recipes,
      after.inventory.recipes,
      (entry) => entry.name,
      'recipesLearned',
    );
  if (before.inventory !== after.inventory) recordTrophies(before.inventory, after.inventory);
  if (before.player !== after.player) {
    const previousDestinies = before.player.player.destiny;
    const destinies = after.player.player.destiny;
    if (previousDestinies !== destinies) {
      recordDiscoveries(previousDestinies, destinies, (name) => name, 'destiniesGained');
    }
    recordDiscoveries(
      before.player.knownManuals,
      after.player.knownManuals ?? [],
      (entry) => entry.name,
      'manualsLearned',
    );
    recordDiscoveries(
      before.player.player.knownTechniques,
      after.player.player.knownTechniques,
      (entry) => entry.name,
      'combatTechniquesLearned',
    );
    recordDiscoveries(
      before.player.player.craftingTechniques,
      after.player.player.craftingTechniques,
      (entry) => entry.technique,
      'craftingTechniquesLearned',
    );
  }
  if (before.research.queue !== after.research.queue) {
    const previous = new Map(before.research.queue.map((entry) => [entry.material, entry]));
    for (const entry of after.research.queue) {
      const oldEntry = previous.get(entry.material);
      if (!oldEntry) addMetric('researchMaterialsQueued/' + entry.material);
      const discoveries = (entry.discovered?.length ?? 0) - (oldEntry?.discovered?.length ?? 0);
      if (discoveries > 0) addMetric('researchRecipesDiscovered/' + entry.material, discoveries);
      if (oldEntry?.remaining.length && !entry.remaining.length)
        addMetric('researchMaterialsCompleted/' + entry.material);
    }
  }
  if (before.guild.guildRanks !== after.guild.guildRanks) {
    for (const [guild, rank] of Object.entries(after.guild.guildRanks ?? {})) {
      const promotions = rank - (before.guild.guildRanks?.[guild] ?? 0);
      if (promotions > 0) {
        addMetric('guildPromotions/' + guild, promotions);
        maxMetric('highestGuildRank/' + guild, rank);
      }
    }
  }
  if (before.guild.guildApproval !== after.guild.guildApproval) {
    for (const [guild, approval] of Object.entries(after.guild.guildApproval ?? {})) {
      const earned = approval - (before.guild.guildApproval?.[guild] ?? 0);
      if (earned > 0) addMetric('guildApprovalEarned/' + guild, earned);
    }
  }
  if (before.guild !== after.guild) {
    if (addGuildAcceptedQuest.match(action))
      addMetric('guildCommissionsAccepted/' + action.payload.guild);
    if (addGuildAcceptedPromotionQuest.match(action))
      addMetric('guildPromotionTrialsAccepted/' + action.payload.guild);
  }
  if (before.crafting !== after.crafting && after.crafting.trainingMode) {
    const { recipeTypeId, tier, conditionName } = after.crafting.trainingMode;
    if (initCrafting.match(action)) addMetric('furnaceTrialsStarted/' + recipeTypeId);
    if (setCraftResult.match(action) && !before.crafting.craftResult) {
      const { state, item } = action.payload;
      addMetric('furnaceTrialOutcomes/' + state);
      const requiredState = after.crafting.recipe?.isSublimeCraft ? 'sublime' : 'perfect';
      if (state === requiredState) {
        addMetric('furnaceTrialsCleared/' + recipeTypeId);
        if (conditionName) addMetric('furnaceConditionsCleared/' + conditionName);
        maxMetric('highestFurnaceTier/' + recipeTypeId, tier);
        const quality = item?.harmonyAugment?.quality;
        if (quality) maxMetric('highestFurnaceQuality/' + recipeTypeId, quality);
      }
    }
  }
}

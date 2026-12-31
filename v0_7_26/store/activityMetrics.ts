import { isAction, type Middleware } from '@reduxjs/toolkit';
import { recordProgressionMetrics } from './progressionMetrics';
import { recordCollectionMetrics } from './collectionMetrics';
import { recordSocialMetrics } from './socialMetrics';
import { recordAdventureMetrics } from './adventureMetrics';
import type { RootState } from './index';
import { ASPECT_MAX, ASPECTS } from '../data/life/manifestationAspects';
import { inheritancePieceTotal } from '../data/characters/jiaohuaLin/jiaohuaLinFlags';
import { realmCalendarDay } from '../util/realmMetrics';
import { recordPlayerSectRealmAdvancement } from './slices/sectSlice';
import { addMetric, maxMetric, minMetric } from '../util/playerMetrics';
import { getMasteryRealm } from '../util/masteryUtils';
import { sectRanks } from '../types/sect';
import { realms } from '../types/realm';
import { markReached } from './slices/mineSlice';
import { initExpedition, markExplored } from './slices/expeditionSlice';
import { beginExitMysticalRegion, initMysticalRegion } from './slices/mysticalRegionSlice';
import { completeRaid } from './slices/fallenStarSlice';
import { consumePill, setCraftResult } from './slices/crafting/craftingSlice';
import { recordCraftingActionUsed, recordFlaresSpent } from './slices/monthSlice';
import { updateCraftingTechnique, updateTechnique } from './slices/playerSlice';
import { recordItemUse } from '../util/activityMetrics';
import { playerWinItem } from './slices/auctionSlice';
import { getSpiritStonesEarned } from './batchState';
import { attunementGemChanged } from './attunementGemAction';
import { battleArtLearned } from '../battle/actions';
import { markExploration } from './slices/gameDataSlice';

// Reducers also publish committed snapshots from event steps and calendar batches.
// Compare the relevant scalars there so loading, previews and rolled-back batches earn nothing.
export const activityMetricsMiddleware: Middleware<object, RootState> =
  ({ getState }) =>
  (next) =>
  (action) => {
    const before = getState();
    const result = next(action);
    const after = getState();
    if (
      !before.newGame.characterCreated ||
      before === after ||
      !isAction(action) ||
      action.type === 'RESTORE_STATE' ||
      action.type.startsWith('debug/')
    )
      return result;

    recordProgressionMetrics(before, after, action);
    recordCollectionMetrics(before, after, action);
    recordSocialMetrics(before, after, action);
    recordAdventureMetrics(before, after, action);

    if (before.inventory !== after.inventory || 'meta' in action) {
      const delta = after.inventory.money - before.inventory.money;
      const earned = getSpiritStonesEarned(action, delta);
      if (earned > 0) addMetric('spiritStonesEarned', earned);
      if (earned > delta) addMetric('spiritStonesSpent', earned - delta);
    }
    if (before.month !== after.month) {
      const overflow = (after.month.eventQiOverflow ?? 0) - (before.month.eventQiOverflow ?? 0);
      if (overflow > 0) addMetric('qiOverflowed', overflow);
    }
    if (before.calendar !== after.calendar) {
      const days = realmCalendarDay(after.calendar) - realmCalendarDay(before.calendar);
      const realm = before.player.player.realm;
      if (days > 0) {
        addMetric(`realmDays/${realm}`, days);
        const characterKey = before.newGame.realmJourney?.characterKey;
        if (characterKey) addMetric(`realmDaysByCharacter/${characterKey}/${realm}`, days);
      }
    }
    if (
      before.sect.rank !== after.sect.rank &&
      sectRanks.indexOf(after.sect.rank) > sectRanks.indexOf(before.sect.rank)
    ) {
      addMetric('sectPromotions/' + after.sect.rank);
    }
    if (before.breakthrough !== after.breakthrough) {
      const old = before.breakthrough.lifeFlourishing?.manifestation;
      const current = after.breakthrough.lifeFlourishing?.manifestation;
      if (
        old &&
        current &&
        old !== current &&
        ASPECTS.every((aspect) => current[aspect] >= ASPECT_MAX) &&
        ASPECTS.some((aspect) => old[aspect] < ASPECT_MAX)
      ) {
        const months =
          (after.calendar.year - current.birthYear) * 12 +
          after.calendar.month -
          current.birthMonth;
        addMetric('lifeformsFullyDeveloped');
        addMetric('monthsDevelopingLife', months);
        minMetric('fastestLifeDevelopmentMonths', months);
      }
    }
    if (
      before.research !== after.research &&
      (after.research.glyphs?.length ?? 0) > (before.research.glyphs?.length ?? 0)
    ) {
      for (const glyph of after.research.glyphs) {
        if (!before.research.glyphs?.includes(glyph)) addMetric('vaultGlyphsInscribed/' + glyph);
      }
    }
    if (!before.player.player.injured && after.player.player.injured) addMetric('timesInjured');
    if (before.gameData.flags !== after.gameData.flags) {
      const delivered =
        (after.gameData.flags?.[inheritancePieceTotal] ?? 0) -
        (before.gameData.flags?.[inheritancePieceTotal] ?? 0);
      if (delivered > 0) addMetric('inheritancePiecesDelivered', delivered);
    }
    if (before.location.current !== after.location.current && after.location.current) {
      addMetric(`arrivals/${after.location.current}`);
    }

    if (attunementGemChanged.match(action)) {
      const { consumed, extracted } = action.payload;
      if (consumed) addMetric('attunementGemsSocketed/' + consumed.name);
      if (extracted) addMetric('attunementsExtracted/' + extracted.name);
    } else if (battleArtLearned.match(action)) {
      addMetric('battleCrystalsSpent/' + action.payload.crystal, action.payload.cost);
    } else if (recordPlayerSectRealmAdvancement.match(action)) {
      const { fromRealm, toRealm, at } = action.payload;
      const journey = before.newGame.realmJourney;
      if (
        journey?.realm === fromRealm &&
        journey.enteredOn !== undefined &&
        after.player.player.realm === toRealm &&
        realms.indexOf(toRealm) === realms.indexOf(fromRealm) + 1
      ) {
        const days = realmCalendarDay(at) - journey.enteredOn;
        if (days >= 0) {
          minMetric(`shortestRealmDays/${fromRealm}`, days);
          minMetric(`shortestRealmDaysByCharacter/${journey.characterKey}/${fromRealm}`, days);
        }
      }
    } else if (markReached.match(action)) {
      const { mineId, key } = action.payload;
      const mine = before.mine.mines[mineId];
      if (mine && !mine.reached.includes(key)) {
        addMetric(`mineNodesExplored/${mineId}`);
        const [tile, point] = key.split(' ');
        const chamber = mine.tiles[tile]?.chambers.find((node) => `${node.x},${node.y}` === point);
        if (chamber) addMetric(`mineChambersExplored/${mineId}/${chamber.chamber.name}`);
      }
    } else if (initExpedition.match(action)) {
      addMetric(`expeditionsStarted/${action.payload.name}`);
    } else if (
      markExplored.match(action) &&
      after.expedition.name &&
      after.expedition.explored.length > before.expedition.explored.length
    ) {
      addMetric(`expeditionTilesExplored/${after.expedition.name}`);
    } else if (playerWinItem.match(action)) {
      addMetric('auctionLotsWon');
      maxMetric('highestWinningBid', action.payload.currentPrice);
    } else if (initMysticalRegion.match(action)) {
      addMetric(`mysticalKeysUsed/${action.payload}`);
    } else if (
      beginExitMysticalRegion.match(action) &&
      !before.mysticalRegion.exiting &&
      before.mysticalRegion.key &&
      !before.mysticalRegion.failedRegion
    ) {
      addMetric(`mysticalRegionsCleared/${before.mysticalRegion.key}`);
    } else if (completeRaid.match(action) && before.fallenStar.activeSites[action.payload]) {
      addMetric(`starRaidsCompleted/${action.payload}`);
    } else if (markExploration.match(action)) {
      addMetric(`locationsExplored/${action.payload.location}`, action.payload.amount ?? 1);
    } else if (recordFlaresSpent.match(action)) {
      addMetric('flaresSpent', action.payload);
    } else if (recordCraftingActionUsed.match(action)) {
      addMetric(`craftingActionsUsed/${action.payload}`);
    } else if (consumePill.match(action) && !before.crafting.trainingMode) {
      recordItemUse(action.payload);
    } else if (
      setCraftResult.match(action) &&
      !before.crafting.craftResult &&
      !before.crafting.trainingMode &&
      before.crafting.recipe
    ) {
      const { item, state, qualityTiers } = action.payload;
      addMetric(`craftOutcomes/${state}`);
      if (item) {
        addMetric(`itemsCrafted/${item.name}`, item.stacks ?? 1);
        addMetric('craftingStars', qualityTiers ?? 0);
      }
      const progress = before.crafting.progressState;
      if (progress) {
        addMetric('totalCraftCompletion', progress.completion);
        addMetric('totalCraftPerfection', progress.perfection);
        maxMetric('highestCraftCompletion', progress.completion);
        maxMetric('highestCraftPerfection', progress.perfection);
      }
    } else if (updateTechnique.match(action) || updateCraftingTechnique.match(action)) {
      const player = before.player.player;
      const name = 'technique' in action.payload ? action.payload.technique : action.payload.name;
      const old =
        'technique' in action.payload
          ? player.craftingTechniques.find((t) => t.technique === name)
          : player.knownTechniques.find((t) => t.name === name);
      const count = action.payload.mastery?.length ?? 0;
      const gained = count - (old?.mastery?.length ?? 0);
      if (old && gained > 0) {
        addMetric(`masteriesLearned/${name}`, gained);
        if (count === realms.indexOf(getMasteryRealm(after.player.player.realm))) {
          addMetric(`techniquesFullyMastered/${name}`);
        }
      }
    }

    if (
      !before.expedition.finishExpedition &&
      after.expedition.finishExpedition &&
      after.expedition.name
    ) {
      addMetric(
        `${after.expedition.failedExpedition ? 'expeditionsFailed' : 'expeditionsCompleted'}/${after.expedition.name}`,
      );
    }
    const finished = after.dualCultivation.progressState?.completionState;
    if (
      finished &&
      !before.dualCultivation.progressState?.completionState &&
      after.dualCultivation.partner
    ) {
      addMetric(`dualCultivations/${after.dualCultivation.partner.character}`);
      addMetric(`dualCultivationOutcomes/${finished}`);
    }
    return result;
  };

import { saveBattleFormation } from './slices/battleSlice';
import { battlePlayerArtEquipped } from '../battle/actions';
import type { UnknownAction } from '@reduxjs/toolkit';
import { questMap } from '../data/quests/quests';
import { evalExp } from '../util/evalExpNoFloor';
import { getFlags } from '../util/getFlags';
import { getGlobalModFlags } from '../util/globalModFlags';
import { isQuestExpired } from '../util/questDeadline';
import { collectMineExtractors, markChamberExtracting } from './slices/mineSlice';
import { getQuestCurrentStepIndex, removeCompletedQuests, updateQuests } from './slices/questSlice';
import { completeRaid } from './slices/fallenStarSlice';
import type { BattleResult } from '../types/battle';
import type { BattlesState } from '../types/battleSimulation';
import type { SoulShardDelveState } from '../types/soulShardDelve';
import { addMetric, maxMetric, minMetric } from '../util/playerMetrics';
import type { RootState } from './index';

export function recordDelveMetrics(before: SoulShardDelveState, after: SoulShardDelveState) {
  const key = after.delveKey ?? before.delveKey;
  if (!key) return;
  const old = before.currentRun;
  const run = after.currentRun;
  if (!old && run) addMetric(`delvesStarted/${key}`);
  if (old && !run) {
    const previous = before.progression?.[key];
    const current = after.progression?.[key];
    if (current && previous && current !== previous) {
      addMetric(`delveQitherBanked/${key}`, current.accumulatedQither - previous.accumulatedQither);
      addMetric(`delveThresholdsReached/${key}`, current.thresholdIndex - previous.thresholdIndex);
      addMetric(
        `delveIntensityRewards/${key}`,
        (current.claimedIntensityRewards ?? 0) - (previous.claimedIntensityRewards ?? 0),
      );
    }
  }
  if (!old || !run || old === run) return;
  if (!old.failedRun && run.failedRun) addMetric(`delvesFailed/${key}`);
  for (let i = old.currentRoomIndex; i < Math.min(run.currentRoomIndex, run.nodes.length); i++) {
    const node = run.nodes[i];
    addMetric(`delveVestigesCleared/${node.room.id}`, node.count);
    maxMetric('mostVestigesInOneRoom', node.count);
  }
  if (
    !run.failedRun &&
    old.currentRoomIndex <= run.nodes.length &&
    run.currentRoomIndex > run.nodes.length
  ) {
    addMetric(`delveBossesDefeated/${key}`);
    maxMetric(`highestDelveIntensity/${key}`, run.progressQither);
    maxMetric('mostCursesSurvivedInDelve', run.curses.length);
  }
  for (let i = old.blessings.length; i < run.blessings.length; i++)
    addMetric(`delveBlessings/${run.blessings[i]}`);
  for (let i = old.curses.length; i < run.curses.length; i++)
    addMetric(`delveCurses/${run.curses[i]}`);
  if (run.openedRewards !== old.openedRewards) {
    for (let i = 0; i < run.rewards.length; i++) {
      if (run.openedRewards?.[i] && !old.openedRewards?.[i])
        addMetric(`delveRemnantsOpened/${run.rewards[i].pool}`);
    }
  }
}

export function recordBattleReport(encounter: string, report: BattleResult) {
  addMetric(`tacticalBattleOutcomes/${report.outcome}`);
  const allies = report.units.filter((unit) => unit.side === 'ally');
  let deployed = 0;
  let survivors = 0;
  for (const unit of allies) {
    if (!(unit.summoned ?? !unit.rosterUnitId)) {
      deployed++;
      if (unit.survived) survivors++;
    }
    if (unit.consequence) addMetric(`tacticalBattleConsequences/${unit.consequence}`);
    const stats = unit.statistics;
    addMetric('tacticalDamageIntercepted', stats.damageIntercepted);
    addMetric('tacticalHealing', stats.healing);
    addMetric('tacticalBarriers', stats.barrier);
    for (const [art, uses] of Object.entries(stats.artUses))
      addMetric(`tacticalArtUses/${art}`, uses);
  }
  maxMetric('largestTacticalDeployment', deployed);
  if (report.outcome !== 'victory') {
    addMetric(`tacticalUnsuccessfulBattles/${encounter}/${report.outcome}`);
    return;
  }
  addMetric(`tacticalVictories/${encounter}`);
  minMetric(`fastestTacticalVictorySeconds/${encounter}`, report.duration);
  if (deployed > 0 && deployed === survivors) addMetric('tacticalVictoriesWithoutCasualties');
  if (deployed > 1 && survivors === 1) addMetric('tacticalLastSurvivorVictories');
}

export function recordTacticalMetrics(before: BattlesState, after: BattlesState) {
  const active = after.active;
  if (active && before.active?.id !== active.id) {
    const encounter = active.initial.encounter;
    addMetric('tacticalBattlesStarted/' + (encounter.sectRaid?.id ?? encounter.name));
  }
  if (
    active?.result &&
    active.settled &&
    before.active?.id === active.id &&
    !before.active.settled
  ) {
    const encounter = active.initial.encounter;
    recordBattleReport(encounter.sectRaid?.id ?? encounter.name, active.result);
  }
  const oldArts = before.learnedPlayerArts;
  const arts = after.learnedPlayerArts;
  if (arts && arts !== oldArts) {
    for (let i = oldArts?.length ?? 0; i < arts.length; i++)
      addMetric(`tacticalArtsLearned/${arts[i]}`);
  }
}

export function recordExpeditionMetrics(
  before: RootState['expedition'],
  after: RootState['expedition'],
) {
  if (!after.name || before.finishExpedition || !after.finishExpedition) return;
  const secured = after.extractedItems.reduce((sum, entry) => sum + entry.count, 0);
  if (after.failedExpedition) {
    addMetric('expeditionItemsSavedFromFailedRuns', secured);
    return;
  }
  const recovered = secured + after.foundItems.reduce((sum, entry) => sum + entry.count, 0);
  maxMetric('largestExpeditionPartyHaul', recovered);
  maxMetric('mostExpeditionTilesSurveyed', Math.max(0, after.explored.length - 1));
  maxMetric('highestInstabilityEscaped', after.instability);
  if (after.team.length === 0) addMetric(`soloExpeditionsCompleted/${after.name}`);
}

function recordMysticalRegionMetrics(
  before: RootState['mysticalRegion'],
  after: RootState['mysticalRegion'],
) {
  if (!before.key || before.key !== after.key || (before.exiting && !after.exiting)) return;
  const key = before.key;
  if (!before.failedRegion && after.failedRegion) {
    addMetric('mysticalRegionsFailed/' + key);
  }
  if (after.progressIndex > before.progressIndex) {
    addMetric('mysticalStagesCleared/' + key, after.progressIndex - before.progressIndex);
    maxMetric('highestMysticalStage/' + key, after.progressIndex);
    addMetric('mysticalBlessingsReceived/' + key, after.blessings.length - before.blessings.length);
    addMetric('mysticalCursesReceived/' + key, after.curses.length - before.curses.length);
  }
  if (!before.coreSacrificed && after.coreSacrificed) addMetric('mysticalCoresSacrificed/' + key);
  if (!before.exiting && after.exiting && !after.failedRegion)
    maxMetric('mostCursesSurvivedInMysticalRegion', after.curses.length);
  if (before.openedRewards !== after.openedRewards) {
    const opened = (after.openedRewards ?? []).filter(
      (value, index) => value && !before.openedRewards?.[index],
    );
    addMetric('mysticalRewardsOpened/' + key, opened.length);
  }
}

function recordMineExtractors(before: RootState['mine'], action: UnknownAction) {
  if (collectMineExtractors.match(action)) {
    const entries = before.mines[action.payload]?.extractors;
    for (const extractor of Object.values(entries ?? {}))
      addMetric('extractorOreCollected/' + extractor.ore, Math.floor(extractor.accumulated));
  } else if (markChamberExtracting.match(action)) {
    const { mineId, key, ore } = action.payload;
    const previous = before.mines[mineId]?.extractors?.[key];
    if (previous) {
      addMetric('extractorsReplaced/' + mineId);
      addMetric('extractorOreCollected/' + previous.ore, Math.floor(previous.accumulated));
    } else {
      addMetric('extractorsInstalled/' + mineId);
    }
    maxMetric('fastestMineExtractorPerMonth/' + ore, action.payload.ratePerMonth);
  }
}

function recordQuestMetrics(before: RootState, after: RootState, action: UnknownAction) {
  const previous = before.quests.quests;
  const current = after.quests.quests;
  if (current.length > previous.length) {
    const prior = new Set(previous.map((entry) => entry.name));
    for (const entry of current) {
      const def = questMap[entry.name];
      if (def && !prior.has(entry.name)) addMetric('questsAccepted/' + def.category);
    }
    return;
  }

  if (current.length >= previous.length) return;
  const removingCompleted = removeCompletedQuests.match(action);
  const checkingDeadlines = updateQuests.match(action) || before.calendar !== after.calendar;
  if (!removingCompleted && !checkingDeadlines) return;

  const remaining = new Set(current.map((entry) => entry.name));
  let deadlineFlags: Record<string, number> | undefined;
  for (const entry of previous) {
    const def = questMap[entry.name];
    if (!def || remaining.has(entry.name)) continue;
    if (removingCompleted) {
      if (getQuestCurrentStepIndex(entry, action.payload) >= def.steps.length) {
        addMetric('questsCompleted/' + def.category);
      } else if (def.failureCondition && evalExp(def.failureCondition, action.payload)) {
        addMetric('questsFailed/' + def.category);
      }
    } else if (isQuestExpired(entry, after.calendar)) {
      deadlineFlags ??= getFlags(before, getGlobalModFlags());
      const step = def.steps[getQuestCurrentStepIndex(entry, deadlineFlags)];
      if (step?.kind !== 'missionHall') addMetric('questsExpired/' + def.category);
    }
  }
}

export function recordAdventureMetrics(before: RootState, after: RootState, action: UnknownAction) {
  if (before.soulShardDelve !== after.soulShardDelve)
    recordDelveMetrics(before.soulShardDelve, after.soulShardDelve);
  if (before.expedition !== after.expedition)
    recordExpeditionMetrics(before.expedition, after.expedition);
  if (before.battles !== after.battles) {
    recordTacticalMetrics(before.battles, after.battles);
    if (saveBattleFormation.match(action)) addMetric('tacticalFormationsSaved');
    if (battlePlayerArtEquipped.match(action)) {
      const { slot } = action.payload;
      const art = after.battles.playerArts?.[slot];
      if (art && art !== before.battles.playerArts?.[slot])
        addMetric('tacticalArtsEquipped/' + art);
    }
  }
  const puzzle = after.formationPuzzle.active;
  const oldPuzzle = before.formationPuzzle.active;
  if (puzzle && (!oldPuzzle || puzzle.attemptId !== oldPuzzle.attemptId))
    addMetric('formationPuzzlesStarted/' + puzzle.flagPrefix);
  if (before.mysticalRegion !== after.mysticalRegion)
    recordMysticalRegionMetrics(before.mysticalRegion, after.mysticalRegion);
  if (before.mine !== after.mine) recordMineExtractors(before.mine, action);
  if (before.quests.quests !== after.quests.quests) recordQuestMetrics(before, after, action);
  if (before.fallenStar !== after.fallenStar && completeRaid.match(action)) {
    const site = before.fallenStar.activeSites[action.payload];
    if (site && !after.fallenStar.activeSites[action.payload])
      addMetric('fallenStarsCleared/' + site.chosenStar);
  }
}

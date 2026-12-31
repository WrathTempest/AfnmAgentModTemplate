import type { RootState } from '../store';
import { newGameTutorials, tutorials } from '../data/tutorial/tutorials';
import { tutorialComplete, tutorialCompleteMonth } from '../data/quests/questFlags';
import { tieOfFateI } from '../data/quests/tieOfFate';
import { trialsOfWorthinessQuest } from '../data/quests/trialsOfWorthinessQuest';
import { trueAwakeningPill } from '../data/items/pills/trueAwakeningPill';
import { advancingFistManual } from '../data/manuals/tutorialManuals/advancingFist';
import { luGianReturnToSectTutorial } from '../data/characters/luGian';
import { festivalActive, festivalEnded } from '../data/tutorial/festivalFlags';
import { festivalLocationId } from '../data/locations/locationNames';

const tutorialReworkMigrated = 'tutorialReworkMigrated';

/** Complete reworked tutorials for existing characters and retire the removed errands. */
export const migrateLegacyTutorial = (state: RootState): boolean => {
  // Festival saves use the new opening, even before induction is complete.
  // The skip route visits the festival before setting its flags at manual selection.
  if (
    state.gameData.flags?.[festivalActive] !== undefined ||
    state.gameData.flags?.[festivalEnded] !== undefined ||
    state.location.visited.includes(festivalLocationId)
  ) {
    return false;
  }

  state.gameData.flags ??= {};
  if (state.gameData.flags[tutorialComplete]) {
    if (state.gameData.flags[tutorialReworkMigrated]) return false;

    let madeChange = false;
    const completedTutorialNames = new Set(tutorials.map((tutorial) => tutorial.name));
    state.gameData.flags[tutorialReworkMigrated] = 1;
    madeChange = true;

    for (const tutorial of tutorials) {
      for (const flag of [tutorial.name, tutorial.name + 'Started', tutorial.name + 'Completed']) {
        if (state.gameData.flags[flag] !== 1) {
          state.gameData.flags[flag] = 1;
          madeChange = true;
        }
      }

      state.tutorial.progress ??= {};
      if (state.tutorial.progress[tutorial.name] !== tutorial.steps.length) {
        state.tutorial.progress[tutorial.name] = tutorial.steps.length;
        madeChange = true;
      }
    }

    if (
      state.tutorial.currentTutorial &&
      completedTutorialNames.has(state.tutorial.currentTutorial.name)
    ) {
      state.tutorial.currentTutorial = undefined;
      state.tutorial.currentStep = 0;
      madeChange = true;
    }

    return madeChange;
  }

  for (const tutorial of newGameTutorials) state.gameData.flags[tutorial.name] = 1;
  for (const flag of [
    'firstMountainUnlocked',
    'gatheringLocationsUnlocked',
    'missionCompleted',
    luGianReturnToSectTutorial,
    tutorialComplete,
  ]) {
    state.gameData.flags[flag] = 1;
  }
  state.gameData.flags[tutorialCompleteMonth] = state.gameData.flags.month ?? 0;

  if (state.player.knownManuals.length === 0) {
    state.player.knownManuals.push({ name: advancingFistManual.name });
    const known = new Set(state.player.player.knownTechniques.map((technique) => technique.name));
    for (const stance of advancingFistManual.style.stances) {
      for (const name of stance.stance) {
        if (!known.has(name)) {
          state.player.player.knownTechniques.push({ name });
          known.add(name);
        }
      }
    }
  }

  if (
    state.player.player.realm === 'mundane' &&
    !state.inventory.items.some((item) => item.name === trueAwakeningPill.name)
  ) {
    state.inventory.items.push({ name: trueAwakeningPill.name, stacks: 1 });
  }
  for (const quest of [tieOfFateI, trialsOfWorthinessQuest]) {
    if (!state.quests.quests.some((progress) => progress.name === quest.name)) {
      state.quests.quests.push({
        name: quest.name,
        seenUpTo: -1,
        completed: [],
        killTally: {},
        raidsComplete: 0,
      });
    }
  }
  return true;
};

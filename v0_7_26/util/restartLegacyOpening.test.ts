// @vitest-environment jsdom
import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '../store';
import { newGameEvent } from '../data/events/festivalOpening';
import { festivalActive, festivalEnded } from '../data/tutorial/festivalFlags';
import { festivalLocationId } from '../data/locations/locationNames';
import { trueAwakeningPill } from '../data/items/pills/trueAwakeningPill';
import { wornCauldron } from '../data/items/cauldron/wornCauldron';
import { trueAwakeningBreakthrough } from '../data/breakthroughs/mundane';
import { canRestartLegacyOpening, restartLegacyOpening } from './restartLegacyOpening';
import { migrateVersion } from './versionMigrator';
import { determineCurrentScreen } from './determineCurrentScreen';

const createLegacySave = () => {
  const state = cloneDeep(rootReducer(undefined, { type: 'test' }));
  state.newGame.characterCreated = true;
  state.newGame.forename = state.player.player.forename = 'Test';
  state.newGame.surname = state.player.player.surname = 'Disciple';
  state.gameData.flags = { healerTutorialCompleted: 1, cultivationTutorial: 1 };
  state.version.version = '0.7.15';
  return state;
};

describe('restarting an early legacy opening', () => {
  it('uses progress flags rather than the player realm to decide eligibility', () => {
    const state = createLegacySave();
    state.player.player.realm = 'bodyForging';
    state.gameData.flags.cultivationTutorialCompleted = 1;
    expect(canRestartLegacyOpening(state)).toBe(true);

    state.player.player.realm = 'mundane';
    state.gameData.flags.newGameEvent3Started = 1;
    expect(canRestartLegacyOpening(state)).toBe(false);
  });

  it.each([
    'newGameEvent4Started',
    'newGameEvent8Started',
    'inventoryTutorial',
    'inventoryTutorialStarted',
    'inventoryTutorialCompleted',
    'manualPavilionTutorialCompleted',
    'setStanceTutorialStarted',
    'craftingTutorialCompleted',
    'missionHallTutorialStarted',
    'exploreWorldTutorial',
    'masteryTutorialCompleted',
    'luGianReturnToSectTutorial',
    'missionCompleted',
    'firstMountainUnlocked',
    'tutorialComplete',
    'tutorialReworkMigrated',
    'legacyOpeningRestarted',
  ])('preserves a save with the later milestone %s', (flag) => {
    const state = createLegacySave();
    state.gameData.flags[flag] = 1;
    const before = cloneDeep(state);
    expect(restartLegacyOpening(state, '0.7.16')).toBeUndefined();
    expect(state).toEqual(before);
  });

  it.each([festivalActive, festivalEnded])(
    'preserves festival saves even when %s is zero',
    (flag) => {
      const state = createLegacySave();
      state.gameData.flags[flag] = 0;
      expect(canRestartLegacyOpening(state)).toBe(false);
    },
  );

  it('preserves the festival skip route before its flags are set and unfinished character creation', () => {
    const state = createLegacySave();
    state.location.visited = [festivalLocationId];
    expect(canRestartLegacyOpening(state)).toBe(false);
    state.location.visited = [];
    state.newGame.characterCreated = false;
    expect(canRestartLegacyOpening(state)).toBe(false);
  });

  it('automatically rebuilds the original character and clears progression before starting the festival', async () => {
    const state = createLegacySave();
    state.newGame.customImagePath = 'custom-player.webp';
    state.newGame.birthBackground = {
      name: 'Test birth',
      description: '',
      physicalStats: { flesh: 1 },
    };
    state.newGame.childBackground = {
      name: 'Test childhood',
      description: '',
      physicalStats: { muscles: 2 },
      spiritStones: 20,
    };
    state.player.player.background = ['Test birth', 'Test childhood', wornCauldron.name];
    state.player.player.physicalStats.flesh = 14;
    state.player.player.physicalStats.muscles = 13;
    state.player.player.realm = 'bodyForging';
    state.breakthrough.previous.mundane = trueAwakeningBreakthrough;
    state.breakthrough.mundane = { pill: trueAwakeningPill.name };
    state.inventory.items = [{ name: trueAwakeningPill.name, stacks: 2 }];
    state.inventory.storage = [{ name: trueAwakeningPill.name, stacks: 1 }];
    state.inventory.money = 9999;
    state.player.knownManuals = [{ name: 'Advancing Fist' }];
    state.quests.quests = [
      { name: 'Learning the Ropes', completed: [], seenUpTo: 1, killTally: {}, raidsComplete: 0 },
    ];
    state.calendar.year = 1100;
    state.gameEvent.gameEvent = {
      location: state.location.current,
      steps: [{ kind: 'addItem', item: trueAwakeningPill, amount: '1' }],
    };
    state.gameEvent.eventStepStack = [state.gameEvent.gameEvent.steps];
    state.gameEvent.indexStack = [0];
    state.tutorial.currentTutorial = { name: 'cultivationTutorial', steps: [] };
    state.mod.activeMods = [{ id: 'test-mod', name: 'Test mod' }];
    state.mod.data = { 'test-mod': { oldProgress: 1 } };
    const before = cloneDeep(state);

    const restarted = await migrateVersion(state, '0.7.16');
    expect(restarted).toBeDefined();
    if (!restarted) return;
    expect(state).toEqual(before);
    expect(restarted.player.player).toMatchObject({
      forename: 'Test',
      surname: 'Disciple',
      customImagePath: 'custom-player.webp',
      realm: 'mundane',
      realmProgress: 'Late',
      qi: 500,
      physicalStats: { flesh: 13, muscles: 13 },
      cauldron: { name: wornCauldron.name },
      background: ['Test birth', 'Test childhood', wornCauldron.name],
    });
    expect(restarted.player.player.hp).toBeGreaterThan(0);
    expect(restarted.newGame.createdAt).toBe(before.newGame.createdAt);
    expect(restarted.newGame.characterCreated).toBe(true);
    expect(restarted.inventory.items.some((item) => item.name === trueAwakeningPill.name)).toBe(
      false,
    );
    expect(restarted.inventory.storage).toEqual([]);
    expect(restarted.inventory.money).toBe(20);
    expect(restarted.player.knownManuals).toEqual([]);
    expect(restarted.quests.quests).toEqual([]);
    expect(restarted.breakthrough.previous).toEqual({});
    expect(restarted.breakthrough.mundane).toBeUndefined();
    expect(restarted.calendar).toMatchObject({ year: 1065, month: 12, day: 29 });
    expect(determineCurrentScreen(restarted)).toBe('event');
    expect(restarted.location.current).toBe(festivalLocationId);
    expect(restarted.gameEvent.gameEvent).toEqual(newGameEvent);
    expect(restarted.gameData.flags).toMatchObject({
      [festivalActive]: 1,
      legacyOpeningRestarted: 1,
    });
    expect(restarted.gameData.flags.tutorialComplete).toBeUndefined();
    expect(restarted.tutorial.currentTutorial).toBeUndefined();
    expect(restarted.mod.activeMods).toEqual(before.mod.activeMods);
    expect(restarted.mod.data).toEqual({});
    expect(restarted.version.version).toBe('0.7.16');
    expect(restarted.sect.disciples.length).toBeGreaterThan(0);
    expect(canRestartLegacyOpening(restarted)).toBe(false);
  });
});

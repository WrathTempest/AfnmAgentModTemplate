import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '../store';
import { trueAwakeningPill } from '../data/items/pills/trueAwakeningPill';
import { tutorialComplete } from '../data/quests/questFlags';
import { festivalActive, festivalEnded } from '../data/tutorial/festivalFlags';
import { cultivationTutorial } from '../data/tutorial/cultivationTutorial';
import { tutorials } from '../data/tutorial/tutorials';
import { festivalLocationId } from '../data/locations/locationNames';
import { migrateLegacyTutorial } from './migrateLegacyTutorial';

const createState = () => cloneDeep(rootReducer(undefined, { type: 'test' }));

describe('legacy tutorial migration (issue #12055)', () => {
  it('does not give a recovery pill or skip progression when reloading the festival', () => {
    const state = createState();
    state.gameData.flags = { [festivalActive]: 1 };
    state.tutorial.progress = { locationTutorial: 3 };
    const before = cloneDeep(state);

    expect(migrateLegacyTutorial(state)).toBe(false);
    expect(state).toEqual(before);

    // Lu Gian gives the opening reward after the player leaves the festival.
    state.gameData.flags[festivalActive] = 0;
    state.gameData.flags[festivalEnded] = 1;
    state.inventory.items.push({ name: trueAwakeningPill.name, stacks: 1 });
    const afterReward = cloneDeep(state);
    expect(migrateLegacyTutorial(state)).toBe(false);
    expect(state).toEqual(afterReward);
  });

  it('preserves explanations after completing or skipping the festival opening', () => {
    const state = createState();
    state.gameData.flags = {
      [festivalActive]: 0,
      [festivalEnded]: 1,
      [tutorialComplete]: 1,
    };
    state.tutorial.currentTutorial = cultivationTutorial;
    state.tutorial.currentStep = 1;
    const before = cloneDeep(state);

    expect(migrateLegacyTutorial(state)).toBe(false);
    expect(state).toEqual(before);
  });

  it('leaves the skip route alone while the starting manual choice is still pending', () => {
    const state = createState();
    state.location.visited = [festivalLocationId];
    const before = cloneDeep(state);

    expect(migrateLegacyTutorial(state)).toBe(false);
    expect(state).toEqual(before);
  });

  it('recognizes an inactive festival flag even without other festival records', () => {
    const state = createState();
    state.gameData.flags = { [festivalActive]: 0 };
    const before = cloneDeep(state);

    expect(migrateLegacyTutorial(state)).toBe(false);
    expect(state).toEqual(before);
  });

  it('still recovers unfinished legacy tutorials without duplicating the recovery pill', () => {
    const state = createState();
    expect(migrateLegacyTutorial(state)).toBe(true);
    expect(state.inventory.items.filter((item) => item.name === trueAwakeningPill.name)).toEqual([
      { name: trueAwakeningPill.name, stacks: 1 },
    ]);
    expect(state.gameData.flags[tutorialComplete]).toBe(1);
    expect(migrateLegacyTutorial(state)).toBe(true);
    expect(migrateLegacyTutorial(state)).toBe(false);
    expect(state.inventory.items.filter((item) => item.name === trueAwakeningPill.name)).toEqual([
      { name: trueAwakeningPill.name, stacks: 1 },
    ]);
  });

  it('still completes replacement explanations once for established legacy characters', () => {
    const state = createState();
    state.gameData.flags = { [tutorialComplete]: 1 };
    state.tutorial.currentTutorial = cultivationTutorial;
    state.tutorial.currentStep = 1;

    expect(migrateLegacyTutorial(state)).toBe(true);
    expect(state.tutorial.currentTutorial).toBeUndefined();
    for (const tutorial of tutorials) {
      expect(state.gameData.flags[tutorial.name + 'Completed']).toBe(1);
      expect(state.tutorial.progress?.[tutorial.name]).toBe(tutorial.steps.length);
    }
    expect(migrateLegacyTutorial(state)).toBe(false);
  });
});

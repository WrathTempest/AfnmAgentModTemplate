/**
 * Regression coverage for issue #9583: the First Elder's pill advice keeps
 * the pill name parameterized, and recipe grants remain part of Body Forging guidance.
 */
import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../../store';
import { initEvent, advanceEvent, pickChoice } from '../../../store/slices/event/eventSlice';
import { updatePlayer } from '../../../store/slices/playerSlice';
import { setFlags } from '../../../store/slices/gameDataSlice';
import type { PlayerEntity } from '../../../types/entity';
import { fleshAnnihalationPillRecipe } from '../../items/recipes/breakthrough/fleshAnnihalationPillRecipe';
import { fleshAnnihalationPill } from '../../items/breakthrough/bodyForgingPill';
import { trialsPassed } from '../../quests/trialsOfWorthinessQuest';
import { firstMountain } from './firstMountain';
import {
  getRawTemplate,
  setGlobalLanguage,
  setGlobalTranslations,
  t,
} from '../../../util/translation';

type Store = ReturnType<typeof makeStore>;

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

const BASE_SOCIAL_STATS = {
  charisma: 1,
  lifespan: 90,
  age: 18,
  battlesense: 0,
  craftskill: 0,
  artefactslots: 1,
  talismanslots: 1,
  condenseEfficiency: 0,
  pillsPerRound: 1,
  pillReplication: 0,
};

const BASE_PHYSICAL_STATS = {
  flesh: 1,
  digestion: 1,
  muscles: 1,
  dantian: 1,
  meridians: 1,
  eyes: 1,
};

const BASE_AFFINITIES = {
  weapon: 0,
  blood: 0,
  celestial: 0,
  cloud: 0,
  blossom: 0,
  none: 0,
  fist: 0,
};

const makePlayer = (realm: PlayerEntity['realm']): PlayerEntity =>
  ({
    imageIndex: 0,
    destiny: [],
    realm,
    realmProgress: 'Late',
    qi: 500,
    hp: 5000,
    sex: 'male',
    forename: 'Test',
    surname: 'Player',
    physicalStats: { ...BASE_PHYSICAL_STATS },
    socialStats: { ...BASE_SOCIAL_STATS },
    affinities: { ...BASE_AFFINITIES },
    reputation: {},
    stances: [],
    clothing: undefined,
    talismans: [undefined, undefined, undefined, undefined, undefined, undefined, undefined],
    artefacts: [undefined, undefined],
    cauldron: undefined,
    flame: undefined,
    craftingLoadout: [],
    craftingTechniques: [{ technique: 'Wait' }],
    mount: undefined,
    knownTechniques: [],
    background: [],
  }) as unknown as PlayerEntity;

const firstElderBuilding = firstMountain.buildings?.find(
  (b) => b.kind === 'custom' && b.name === 'First Elder',
);
if (!firstElderBuilding || firstElderBuilding.kind !== 'custom') {
  throw new Error('Test setup: could not locate First Elder building on First Mountain');
}

const advanceUntilChoiceOrEnd = (store: Store, max = 200) => {
  for (let i = 0; i < max; i++) {
    const state = store.getState().gameEvent;
    if (!state.gameEvent) return;
    const stack = state.eventStepStack;
    const indices = state.indexStack;
    const depth = stack.length - 1;
    if (depth < 0) return;
    let index = indices[depth];
    while (depth >= 0 && index >= stack[depth].length) {
      if (depth === 0) return;
      store.dispatch(advanceEvent());
      const next = store.getState().gameEvent;
      if (!next.gameEvent) return;
      const newDepth = next.eventStepStack.length - 1;
      index = next.indexStack[newDepth];
      if (newDepth !== depth) break;
    }
    const stateAfter = store.getState().gameEvent;
    if (!stateAfter.gameEvent) return;
    const d = stateAfter.eventStepStack.length - 1;
    if (d < 0) return;
    const t = stateAfter.eventStepStack[d];
    const idx = stateAfter.indexStack[d];
    if (idx >= t.length) continue;
    const current = t[idx];
    if (current?.kind === 'choice') return;
    store.dispatch(advanceEvent());
  }
  throw new Error('advanceUntilChoiceOrEnd: too many iterations');
};

const runFirstElderEvent = (store: Store, player: PlayerEntity) => {
  store.dispatch(setFlags({ [trialsPassed]: 1 }));
  store.dispatch(updatePlayer(player));
  store.dispatch(
    initEvent({
      player,
      gameEvent: {
        location: firstMountain.name,
        steps: [...firstElderBuilding.eventSteps],
      },
    }),
  );

  advanceUntilChoiceOrEnd(store);
  store.dispatch(pickChoice(0));
  advanceUntilChoiceOrEnd(store);
  store.dispatch(pickChoice(0));
  advanceUntilChoiceOrEnd(store);
  store.dispatch(pickChoice(0));
  advanceUntilChoiceOrEnd(store);
};

let store: Store;
beforeEach(() => {
  store = makeStore();
});

afterEach(() => {
  setGlobalTranslations({});
  setGlobalLanguage('en');
});

describe('First Elder recipe handout - issue #9583', () => {
  it('translates the pill advice and its item argument after the dialogue is recorded', () => {
    runFirstElderEvent(store, makePlayer('bodyForging'));
    const advice = store
      .getState()
      .gameEvent.textHistory.find((entry) => getRawTemplate(entry.text).includes('{itm_pill}'));
    if (!advice) throw new Error('First Elder pill advice was not recorded');

    const key = getRawTemplate(advice.text);
    expect(key).toContain('{itm_pill}');
    expect(key).not.toContain(fleshAnnihalationPill.name);

    setGlobalTranslations({
      [key]: 'Translated advice: {itm_pill}',
      [fleshAnnihalationPill.name]: 'Translated pill',
    });
    setGlobalLanguage('fr');
    expect(t(advice.text)).toBe('Translated advice: Translated pill');
  });

  it('does not automatically grant recipes when the player has already broken through', () => {
    runFirstElderEvent(store, makePlayer('meridianOpening'));

    const recipes = store.getState().inventory.recipes.map((r) => r.name);
    expect(recipes).not.toContain(fleshAnnihalationPillRecipe.name);
  });

  it('still grants both recipes when the player visits the Elder before breaking through (baseline)', () => {
    runFirstElderEvent(store, makePlayer('bodyForging'));

    const recipes = store.getState().inventory.recipes.map((r) => r.name);
    expect(recipes).toContain(fleshAnnihalationPillRecipe.name);
  });
});

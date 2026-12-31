// Regression test for issue #9577: exploration must not advance on combat loss.
import { describe, expect, it, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';

import { rootReducer } from '../../store';
import { createExploreHandler } from './exploreHandler';
import {
  advanceEvent,
  completeCombat,
  endEvent,
} from '../../store/slices/event/eventSlice';
import { setFlags } from '../../store/slices/gameDataSlice';
import { updatePlayer } from '../../store/slices/playerSlice';
import {
  changeCurrentLocation,
  markCurrentLocationEvent,
} from '../../store/slices/locationSlice';
import { lingyuLurker } from '../../data/monsters/bodyForging/lingyuLurker';
import type { GameLocation } from '../../types/location';
import type { CombatEntity, PlayerEntity } from '../../types/entity';
import type { Item } from '../../types/item';

type Store = ReturnType<typeof makeStore>;

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

const player = { forename: 'Test', surname: 'Player' } as unknown as PlayerEntity;

// Combat-only location with one enemy so the ballot deterministically picks createCombatEvent.
const combatOnlyLocation: GameLocation = {
  name: 'Combat-Only Test Location',
  description: 'Test location with only combat encounters.',
  image: '',
  icon: '',
  screenEffect: 'dust',
  music: 'Silence' as GameLocation['music'],
  ambience: 'Silence' as GameLocation['ambience'],
  position: { x: 0, y: 0 },
  size: 'small',
  explorationCountOverride: 100,
  unlocks: [],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: lingyuLurker,
      intro: [
        {
          kind: 'text',
          text: 'A creature lunges at you from the reeds.',
        },
      ],
    },
  ],
};

const nonCombatLocation: GameLocation = {
  ...combatOnlyLocation,
  name: 'Non-Combat Test Location',
  enemies: [],
  events: [
    {
      rarity: 'mundane',
      condition: '1',
      event: [
        {
          kind: 'text',
          text: 'You find a quiet clearing and sit for a moment.',
        },
        { kind: 'exit' },
      ],
    },
  ],
};

const minimalOptions = (store: Store) => ({
  location: combatOnlyLocation,
  player,
  gameData: store.getState().gameData,
  gameEvent: store.getState().gameEvent,
  flags: store.getState().gameData.flags,
  locationData: store.getState().location,
  unlockedLocations: new Set<string>([combatOnlyLocation.name]),
  questsWithSteps: [] as { quest: never; step: number }[],
  dispatch: store.dispatch,
  playSfx: () => {},
  fallenStar: store.getState().fallenStar,
  charactersData: store.getState().characters,
});

const explorationFor = (store: Store, location: string): number =>
  store.getState().gameData.mapExploration?.[location] ?? 0;

const playerCombatState = (store: Store): CombatEntity =>
  store.getState().combat.playerState!;

const startCombatEncounter = (store: Store) => {
  const handler = createExploreHandler(minimalOptions(store));
  handler();
};

// Advance past text steps until the combat step is current.
const advanceToCombatStep = (store: Store) => {
  for (let i = 0; i < 8; i++) {
    const current = store.getState().gameEvent.eventStepStack[
      store.getState().gameEvent.eventStepStack.length - 1
    ]?.[store.getState().gameEvent.indexStack[store.getState().gameEvent.indexStack.length - 1]];
    if (current?.kind === 'combat' && store.getState().combat.playerState) {
      return;
    }
    store.dispatch(advanceEvent());
  }
};

// Walk through any injected post-combat steps (victory/defeat text, exit) and
// finally dispatch endEvent as the user would when clicking "Return" on the
// event end screen.
const endExplorationEvent = (store: Store) => {
  for (let i = 0; i < 16; i++) {
    const stack = store.getState().gameEvent.eventStepStack;
    const idx = store.getState().gameEvent.indexStack;
    if (stack.length === 0 || idx.length === 0) {
      break;
    }
    store.dispatch(advanceEvent());
  }
  store.dispatch(endEvent({ year: 1, month: 1, day: 1 }));
};

let store: Store;
beforeEach(() => {
  store = makeStore();
  store.dispatch(setFlags({}));
  store.dispatch(changeCurrentLocation(combatOnlyLocation.name));
  // Use an event index the ballot does not contain so the combat enemy stays at full weight.
  store.dispatch(markCurrentLocationEvent(999));
});

describe('exploreHandler - exploration progress is gated on event end + not injured (issue #9577)', () => {
  it('does NOT credit exploration immediately when the explore handler picks an event', () => {
    expect(explorationFor(store, combatOnlyLocation.name)).toBe(0);

    startCombatEncounter(store);

    expect(explorationFor(store, combatOnlyLocation.name)).toBe(0);
  });

  it('credits exploration at event end for a non-combat event when the player is not injured', () => {
    store.dispatch(changeCurrentLocation(nonCombatLocation.name));
    store.dispatch(markCurrentLocationEvent(999));
    const nonCombatHandler = createExploreHandler({
      ...minimalOptions(store),
      location: nonCombatLocation,
    });
    nonCombatHandler();
    expect(explorationFor(store, nonCombatLocation.name)).toBe(0);

    endExplorationEvent(store);

    expect(explorationFor(store, nonCombatLocation.name)).toBe(1);
  });

  it('credits exploration at event end after a combat victory when the player is not injured', () => {
    startCombatEncounter(store);
    expect(explorationFor(store, combatOnlyLocation.name)).toBe(0);

    advanceToCombatStep(store);
    store.dispatch(
      completeCombat(true, playerCombatState(store), [lingyuLurker], [] as Item[]),
    );

    endExplorationEvent(store);

    expect(explorationFor(store, combatOnlyLocation.name)).toBe(1);
  });

  it('does NOT credit exploration at event end after a combat defeat (player injured)', () => {
    startCombatEncounter(store);
    expect(explorationFor(store, combatOnlyLocation.name)).toBe(0);

    advanceToCombatStep(store);
    store.dispatch(
      completeCombat(false, playerCombatState(store), [lingyuLurker], [] as Item[]),
    );
    // completeCombat computes the injury flag from combat HP; this test only
    // exercises the end-event credit path, so force `injured` on after the
    // combat reducer has run.
    store.dispatch(
      updatePlayer({
        ...store.getState().player.player,
        injured: true,
      }),
    );

    endExplorationEvent(store);

    expect(explorationFor(store, combatOnlyLocation.name)).toBe(0);
  });
});
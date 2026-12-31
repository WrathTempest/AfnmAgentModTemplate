import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it, vi } from 'vitest';
import { rootReducer } from '../../../../store';
import { advanceEvent, endEvent, pickChoice } from '../../../../store/slices/event/eventSlice';
import { updateCharacters } from '../../../../store/slices/charactersSlice';
import { dharmaProtector } from '../../../../data/characters/nineMountain/dharmaProtector/sectDharmaProtector';
import { getActivePartyMembers } from '../../../../util/isCharacterInParty';
import { updateInventory } from '../../../../store/slices/inventorySlice';
import { mountainGuardian } from '../../../../data/characters/mountainGuardian';
import { getFlags } from '../../../../util/getFlags';
import { isCharacterInParty } from '../../../../util/isCharacterInParty';
import { handleAttachedItemActions } from './attachedItemActions';
import { guardianSpiritBell } from '../../../../data/items/misc/guardianSpiritBell';

const makeHarness = () => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(updateInventory({ ...store.getState().inventory, items: [guardianSpiritBell] }));
  const setClicked = vi.fn();
  const getActions = (usageRestricted = false) => {
    const state = store.getState();
    return handleAttachedItemActions({
      item: guardianSpiritBell,
      player: state.player.player,
      inventory: state.inventory,
      breakthrough: state.breakthrough,
      knownManuals: [],
      flags: getFlags(state, {}),
      dispatch: store.dispatch,
      setResult: vi.fn(),
      setClicked,
      playSfx: vi.fn(),
      usageRestricted,
    });
  };
  const finishEvent = (choiceIndex = 1) => {
    for (let index = 0; index < 20; index++) {
      const eventState = store.getState().gameEvent;
      const topFrame = eventState.eventStepStack[eventState.eventStepStack.length - 1];
      const topIndex = eventState.indexStack[eventState.indexStack.length - 1];
      const current = topFrame?.[topIndex];
      if (!current) {
        break;
      }
      if (current.kind === 'choice') {
        store.dispatch(pickChoice(choiceIndex));
        continue;
      }
      store.dispatch(advanceEvent());
    }
    expect(store.getState().gameEvent.eventStepStack).toHaveLength(0);
    store.dispatch(endEvent());
    expect(store.getState().gameEvent.gameEvent).toBeUndefined();
  };
  return { store, getActions, finishEvent, setClicked };
};

describe('attached item events', () => {
  it('summons, dismisses, and resummons the guardian without consuming its bell', () => {
    const { store, getActions, finishEvent } = makeHarness();
    store.dispatch(
      updateCharacters({
        ...store.getState().characters,
        followingCharacter: dharmaProtector.name,
        followingRemainingMonths: 5,
      }),
    );
    const trials: ReadonlyArray<readonly [boolean, number]> = [
      [true, 1],
      [false, 0],
      [true, 1],
    ];
    for (const [following, choiceIndex] of trials) {
      getActions().groups[0].buttons[0].onClick();
      finishEvent(choiceIndex);
      expect(isCharacterInParty(mountainGuardian.name, store.getState().characters)).toBe(
        following,
      );
      expect(
        store.getState().inventory.items.find((item) => item.name === guardianSpiritBell.name)
          ?.stacks,
      ).toBe(1);
    }
    expect(mountainGuardian.condition).toBe('1');
    expect(
      mountainGuardian.definitions.every((definition) => definition.locations.length === 0),
    ).toBe(true);
  });

  it('does not run an action when restricted or when the item has been removed', () => {
    const { store, getActions, setClicked } = makeHarness();
    const restricted = getActions(true).groups[0].buttons[0];
    expect(restricted.disabled).toBe(true);
    restricted.onClick();
    const staleAction = getActions().groups[0].buttons[0];
    store.dispatch(updateInventory({ ...store.getState().inventory, items: [] }));
    staleAction.onClick();
    expect(store.getState().gameEvent.gameEvent).toBeUndefined();
    expect(setClicked).not.toHaveBeenCalled();
  });
});

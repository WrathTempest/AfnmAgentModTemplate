// @vitest-environment jsdom
import { useContext } from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { rootReducer, type RootState } from '../../../store';
import * as combatBuilders from '../../../util/createPlayerCombatEntity';
import * as craftingBuilders from '../../../util/createPlayerCraftingEntity';
import { invalidatePlayerEntityCaches } from '../../../util/playerEntityCacheRevision';
import { PlayerEntitiesProvider } from './PlayerEntitiesContext';
import {
  PlayerEntitiesContext,
  type PlayerEntitiesContextValue,
} from './createPlayerEntitiesContext';
import { GameFlagsProvider } from '../gameFlags/GameFlagsContext';
import { useGameFlags } from '../../hooks/useGameFlags';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../hooks/usePlayerCraftingEntities';
import { ManualTooltip } from '../../tooltip/ManualTooltip';
import { heavensStorm } from '../../../data/manuals/miscManuals/heavensStorm';
import { GameTooltipContext, INLINE_TOOLTIP_CONTEXT } from '../../tooltip/tooltipContext';

vi.mock('../../game/techniques/TechniqueAvatar', () => ({
  TechniqueAvatar: () => <span data-technique-avatar />,
}));

const makeStore = () => {
  const initial = rootReducer(undefined, { type: '@@INIT' });
  // A loaded save can have unfrozen slices, but is still an immutable Redux snapshot.
  const loaded: RootState = {
    ...initial,
    player: { ...initial.player, player: { ...initial.player.player } },
    breakthrough: { ...initial.breakthrough },
    characters: { ...initial.characters },
  };
  return configureStore({
    reducer: (state = loaded, action) => {
      if (action.type === 'test/player') {
        return { ...state, player: { ...state.player, player: { ...state.player.player, hp: 1 } } };
      }
      if (action.type === 'test/breakthrough') {
        return {
          ...state,
          breakthrough: { ...state.breakthrough, previous: { ...state.breakthrough.previous } },
        };
      }
      if (action.type === 'test/characters') {
        return {
          ...state,
          characters: { ...state.characters, characterData: { ...state.characters.characterData } },
        };
      }
      if (action.type === 'test/calendar') {
        return { ...state, calendar: { ...state.calendar, day: state.calendar.day + 1 } };
      }
      return state;
    },
  });
};

let readers: PlayerEntitiesContextValue[] = [];
function Reader() {
  const context = useContext(PlayerEntitiesContext);
  const combat = usePlayerCombatEntities();
  const crafting = usePlayerCraftingEntities();
  if (!context) throw new Error('Missing test provider');
  expect(combat).toBe(context);
  expect(crafting).toBe(context);
  readers.push(context);
  return null;
}
function FlagsReader() {
  useGameFlags();
  return <Reader />;
}
const current = (): PlayerEntitiesContextValue => {
  const value = readers.at(-1);
  if (!value) throw new Error('No entity reader rendered');
  return value;
};

beforeEach(() => {
  readers = [];
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('PlayerEntitiesProvider', () => {
  it('builds nothing until requested, then shares one result across consumers', () => {
    const combat = vi.spyOn(combatBuilders, 'createPlayerCombatTooltipEntity');
    const crafting = vi.spyOn(craftingBuilders, 'createPlayerCraftingEntity');
    const store = makeStore();
    expect(Object.isFrozen(store.getState().player.player)).toBe(false);
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <Reader />
          <Reader />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    expect(readers).toHaveLength(2);
    expect(readers[0]).toBe(readers[1]);
    expect(combat).not.toHaveBeenCalled();
    expect(crafting).not.toHaveBeenCalled();
    const entity = readers[0].getPlayerCombatEntity();
    expect(readers[1].getPlayerCombatEntity()).toBe(entity);
    expect(readers[1].getPlayerCombatEntity().stats).toBe(entity.stats);
    expect(combat).toHaveBeenCalledTimes(1);
    expect(crafting).not.toHaveBeenCalled();
    const craft = readers[0].getPlayerCraftingEntity();
    expect(readers[1].getPlayerCraftingEntity()).toBe(craft);
    expect(crafting).toHaveBeenCalledTimes(1);
  });

  it('invalidates relevant inputs lazily and preserves results for unchanged inputs', () => {
    const combat = vi.spyOn(combatBuilders, 'createPlayerCombatTooltipEntity');
    const crafting = vi.spyOn(craftingBuilders, 'createPlayerCraftingEntity');
    const store = makeStore();
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <Reader />
        </PlayerEntitiesProvider>
      </Provider>,
    );
    const initial = current();
    const entity = initial.getPlayerCombatEntity();
    const craft = initial.getPlayerCraftingEntity();
    const renders = readers.length;
    act(() => {
      store.dispatch({ type: 'test/calendar' });
    });
    expect(readers).toHaveLength(renders);
    expect(current()).toBe(initial);
    act(() => {
      store.dispatch({ type: 'test/characters' });
    });
    expect(readers).toHaveLength(renders);
    expect(current()).toBe(initial);
    expect(current().getPlayerCombatEntity()).toBe(entity);
    expect(current().getPlayerCraftingEntity()).toBe(craft);
    expect(combat).toHaveBeenCalledTimes(1);
    expect(crafting).toHaveBeenCalledTimes(1);
    act(() => {
      store.dispatch({ type: 'test/player' });
    });
    expect(combat).toHaveBeenCalledTimes(1);
    const next = current().getPlayerCombatEntity();
    expect(next).not.toBe(entity);
    expect(next.stats.hp).toBe(1);
    act(() => {
      store.dispatch({ type: 'test/breakthrough' });
    });
    expect(combat).toHaveBeenCalledTimes(2);
    expect(current().getPlayerCombatEntity()).not.toBe(next);
    const beforeRevision = current().getPlayerCombatEntity();
    invalidatePlayerEntityCaches();
    expect(current().getPlayerCombatEntity()).not.toBe(beforeRevision);
  });

  it('shares baseline calculations with GameFlagsProvider', () => {
    const combat = vi.spyOn(combatBuilders, 'createPlayerCombatTooltipEntity');
    const crafting = vi.spyOn(craftingBuilders, 'createPlayerCraftingEntity');
    const store = makeStore();
    render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <GameFlagsProvider>
            <FlagsReader />
          </GameFlagsProvider>
        </PlayerEntitiesProvider>
      </Provider>,
    );
    expect(combat).toHaveBeenCalledTimes(1);
    expect(crafting).toHaveBeenCalledTimes(1);
    current().getPlayerCombatEntity();
    current().getPlayerCraftingEntity();
    expect(combat).toHaveBeenCalledTimes(1);
    expect(crafting).toHaveBeenCalledTimes(1);
    act(() => {
      store.dispatch({ type: 'test/calendar' });
    });
    expect(combat).toHaveBeenCalledTimes(1);
    expect(crafting).toHaveBeenCalledTimes(1);
  });

  it('discards its caches on unmount instead of sharing them between games', () => {
    const store = makeStore();
    const tree = (
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <Reader />
        </PlayerEntitiesProvider>
      </Provider>
    );
    const view = render(tree);
    const first = current().getPlayerCombatEntity();
    view.unmount();
    render(tree);
    expect(current().getPlayerCombatEntity()).not.toBe(first);
  });

  it("renders the distinct Heaven's Storm techniques with one combat build", () => {
    const combat = vi.spyOn(combatBuilders, 'createPlayerCombatTooltipEntity');
    const store = makeStore();
    const state = store.getState();
    const view = render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <GameTooltipContext.Provider value={INLINE_TOOLTIP_CONTEXT}>
            <ManualTooltip
              manual={heavensStorm}
              player={state.player.player}
              breakthrough={state.breakthrough}
            />
          </GameTooltipContext.Provider>
        </PlayerEntitiesProvider>
      </Provider>,
    );
    const techniques = new Set(heavensStorm.style.stances.flatMap((stance) => stance.stance));
    expect(view.container.querySelectorAll('[data-technique-avatar]')).toHaveLength(techniques.size);
    expect(combat).toHaveBeenCalledTimes(1);
    view.rerender(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <GameTooltipContext.Provider value={INLINE_TOOLTIP_CONTEXT}>
            <ManualTooltip
              manual={heavensStorm}
              player={state.player.player}
              breakthrough={state.breakthrough}
            />
          </GameTooltipContext.Provider>
        </PlayerEntitiesProvider>
      </Provider>,
    );
    expect(combat).toHaveBeenCalledTimes(1);
  });
});

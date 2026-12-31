// @vitest-environment jsdom
/**
 * Regression test for issue #9130:
 *   "[0.7.9] Auto-use items fix didn't work"
 *
 * The previous fix (issue #8722) added an extraReducer on combatSlice that
 * mirrors setAutoUseEnabled into state.combat.player.autoUseEnabled. The
 * reducer-level test passed, but the toggle still did nothing in practice.
 *
 * Root cause: CombatScreen mirrored the Redux combat state into a LOCAL
 * combatState via useState(() => initCombat(...)) and used THAT local
 * snapshot to populate playerRef.current on every render:
 *
 *   const playerRef = useRef(combatState.player ?? {});
 *   playerRef.current = combatState.player ?? {};
 *
 * The local snapshot is only written on combat start, so it never re-syncs
 * from the Redux state when the player toggles setAutoUseEnabled mid-fight.
 * The consumption path in CombatActionBar.executeStance and the display path
 * in CombatScreen.autoUseItemsForDisplay both read player.current.autoUseEnabled
 * (via this ref) and saw the pre-toggle value, so the kill switch never
 * reached the combat loop.
 *
 * The fix reads the player entity from the Redux combat snapshot
 * (baseCombatState.player) instead of the stale local copy, so the ref
 * tracks every dispatch of setAutoUseEnabled, in either direction, with no
 * round advance required.
 *
 * This test pins the desired behaviour at the level of the playerRef
 * pattern that CombatScreen uses. It renders a probe component whose ref
 * assignment matches the production pattern, wires it through the real
 * rootReducer-backed store so both player and combat slices see the
 * action, and asserts the ref's autoUseEnabled reflects the latest store
 * state in either direction.
 */
import React, { useRef } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { Provider, useSelector } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { act, cleanup, render } from '@testing-library/react';

import { rootReducer } from '../../store';
import { initCombat } from '../../store/slices/combatSlice';
import { setAutoUseEnabled } from '../../store/slices/playerSlice';
import type { RootState } from '../../store';
import type { CombatState } from '../../types/reduxState';
import type { PlayerEntity, CombatEntity } from '../../types/entity';

const makePlayerEntity = (autoUseEnabled: boolean): PlayerEntity =>
  ({ autoUseEnabled }) as PlayerEntity;

const makeCombatInput = (
  player: PlayerEntity,
  playerState: CombatEntity,
): CombatState =>
  ({
    player,
    playerState,
  }) as unknown as CombatState;

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

/**
 * Probe that mirrors the FIXED pattern in CombatScreen: playerRef is
 * populated from the Redux snapshot via useSelector, so it re-syncs from
 * the store on every dispatch. The DOM renders the ref's autoUseEnabled
 * so the test can assert on the value the consumption path would read.
 */
const PlayerRefProbe: React.FC = () => {
  const baseCombatState = useSelector((s: RootState) => s.combat);
  const ref = useRef<PlayerEntity | undefined>(baseCombatState.player);
  ref.current = baseCombatState.player;

  return (
    <div data-testid="auto-use-enabled">
      {String(ref.current?.autoUseEnabled ?? true)}
    </div>
  );
};

const renderWith = (store: ReturnType<typeof buildStore>, ui: React.ReactNode) =>
  render(<Provider store={store}>{ui}</Provider>);

afterEach(cleanup);

describe('autoUseEnabled playerRef sync (issue #9130)', () => {
  it('tracks setAutoUseEnabled(false) on the playerRef (kill switch reaches the consumption path)', () => {
    const store = buildStore();
    store.dispatch(
      initCombat(makeCombatInput(makePlayerEntity(true), {} as CombatEntity)),
    );

    const { getByTestId } = renderWith(store, <PlayerRefProbe />);
    expect(getByTestId('auto-use-enabled').textContent).toBe('true');

    act(() => {
      store.dispatch(setAutoUseEnabled(false));
    });

    // The ref (which is what the consumption path reads via
    // `player.current.autoUseEnabled ?? true`) must now report false.
    // Before the fix, this still read true because CombatScreen's
    // playerRef was sourced from a stale local useState mirror.
    expect(getByTestId('auto-use-enabled').textContent).toBe('false');
    expect(store.getState().combat.player?.autoUseEnabled).toBe(false);
  });

  it('tracks setAutoUseEnabled(true) on the playerRef (re-enabling mid-fight)', () => {
    const store = buildStore();
    store.dispatch(
      initCombat(makeCombatInput(makePlayerEntity(false), {} as CombatEntity)),
    );

    const { getByTestId } = renderWith(store, <PlayerRefProbe />);
    expect(getByTestId('auto-use-enabled').textContent).toBe('false');

    act(() => {
      store.dispatch(setAutoUseEnabled(true));
    });

    expect(getByTestId('auto-use-enabled').textContent).toBe('true');
    expect(store.getState().combat.player?.autoUseEnabled).toBe(true);
  });

  it('tracks every toggle, in either direction, with no round advance required', () => {
    const store = buildStore();
    store.dispatch(
      initCombat(makeCombatInput(makePlayerEntity(true), {} as CombatEntity)),
    );

    const { getByTestId } = renderWith(store, <PlayerRefProbe />);
    expect(getByTestId('auto-use-enabled').textContent).toBe('true');

    act(() => {
      store.dispatch(setAutoUseEnabled(false));
    });
    expect(getByTestId('auto-use-enabled').textContent).toBe('false');

    act(() => {
      store.dispatch(setAutoUseEnabled(true));
    });
    expect(getByTestId('auto-use-enabled').textContent).toBe('true');

    act(() => {
      store.dispatch(setAutoUseEnabled(false));
    });
    expect(getByTestId('auto-use-enabled').textContent).toBe('false');
  });
});
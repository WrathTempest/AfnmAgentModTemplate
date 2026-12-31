import { describe, it, expect } from 'vitest';
import combatReducer, { initCombat } from './combatSlice';
import playerReducer, { setAutoUseEnabled } from './playerSlice';
import { CombatState, PlayerState } from '../../types/reduxState';
import { PlayerEntity, CombatEntity } from '../../types/entity';

// Regression test for issue #8722: the "Use auto-use items" toggle does not take
// effect until the next combat. `state.combat.player` is a snapshot copied from
// `state.player.player` at combat start. When the player dispatches
// `setAutoUseEnabled` mid-fight, only the player slice updates. The combat
// snapshot stays stale, so the kill-switch reads in CombatScreen/CombatActionBar
// (`playerRef.current.autoUseEnabled ?? true`) keep returning the pre-toggle
// value and items are still consumed.

const basePlayer = (): PlayerState => playerReducer(undefined, { type: '@@INIT' });

const makePlayerEntity = (autoUseEnabled: boolean): PlayerEntity =>
  ({ autoUseEnabled }) as PlayerEntity;

const makeCombatState = (player: PlayerEntity, playerState: CombatEntity): CombatState =>
  ({
    player,
    playerState,
  }) as unknown as CombatState;

const baseCombat = (): ReturnType<typeof combatReducer> =>
  combatReducer(undefined, { type: '@@INIT' });

describe('combatSlice autoUseEnabled sync (issue #8722)', () => {
  it('propagates setAutoUseEnabled(false) from player slice into combat snapshot', () => {
    // Arrange: combat initialised with the player's auto-use enabled.
    const playerState = basePlayer();
    const initialPlayerEntity = makePlayerEntity(true);
    let combat = combatReducer(
      baseCombat(),
      initCombat(makeCombatState(initialPlayerEntity, {} as CombatEntity)),
    );
    expect(combat.player?.autoUseEnabled).toBe(true);

    // Act: player toggles the kill switch mid-fight.
    const nextPlayer = playerReducer(playerState, setAutoUseEnabled(false));
    expect(nextPlayer.player.autoUseEnabled).toBe(false);

    // Assert (currently failing): the combat snapshot mirrors the new value
    // so CombatScreen's `playerRef.current.autoUseEnabled` reads the live
    // setting and the consumption path skips items.
    combat = combatReducer(combat, setAutoUseEnabled(false));
    expect(combat.player?.autoUseEnabled).toBe(false);
  });

  it('propagates setAutoUseEnabled(true) back into combat snapshot', () => {
    const playerState = basePlayer();
    const initialPlayerEntity = makePlayerEntity(false);
    let combat = combatReducer(
      baseCombat(),
      initCombat(makeCombatState(initialPlayerEntity, {} as CombatEntity)),
    );
    expect(combat.player?.autoUseEnabled).toBe(false);

    // Toggle on, propagate to combat snapshot.
    const nextPlayer = playerReducer(playerState, setAutoUseEnabled(true));
    expect(nextPlayer.player.autoUseEnabled).toBe(true);

    combat = combatReducer(combat, setAutoUseEnabled(true));
    expect(combat.player?.autoUseEnabled).toBe(true);
  });
});
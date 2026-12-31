import { describe, expect, it, vi } from 'vitest';
import type { RootState } from '../../..';
import type { OverridePlayerRealmStep, SetContentRealmOverrideStep } from '../../../../types';

/**
 * Regression test for issue #8916: a player who has their effective realm
 * raised (via `overridePlayerRealm` or `setContentRealmOverride`) used to
 * keep seeing the previous-realm stock in shops until the existing
 * `refreshCountdown` ticked down to zero (up to three months later). The
 * two realm-override event-step handlers must trigger a force-refresh of
 * every shop so the higher-realm stock is available immediately.
 *
 * The fix lives in the handlers themselves (which call
 * `forceRefreshAllBuildings` on the player state clone) rather than as a
 * per-shop breakthrough check in `getUpdatedMarketShopState`. The
 * cultivation breakthrough path already goes through `forceUpdateBuildings`
 * from `CultivationChamberScreen`; the realm-override handlers needed the
 * equivalent dispatch but couldn't dispatch a thunk mid-event-step, so
 * they call the helper directly on the state clone.
 *
 * The test mocks the location-slice helper to assert it is (or is not)
 * called, avoiding the heavy `doUpdateLocations` setup.
 */

const forceRefreshAllBuildings = vi.fn();

vi.mock('../../locationSlice', () => ({
  forceRefreshAllBuildings: (...args: unknown[]) => forceRefreshAllBuildings(...args),
}));

// Import after the mock so the handler picks up the mocked helper.
const { handleOverridePlayerRealm } = await import('./handleOverridePlayerRealm');
const { handleSetContentRealmOverride } = await import('./handleSetContentRealmOverride');

const makeState = (
  playerRealm: 'coreFormation' | 'pillarCreation' | 'qiCondensation',
  playerRealmOverride: 'coreFormation' | 'pillarCreation' | 'qiCondensation' | undefined,
  contentRealmOverride: 'coreFormation' | 'pillarCreation' | 'qiCondensation' | undefined,
): RootState =>
  ({
    player: {
      player: {
        realm: playerRealm,
        realmOverride: playerRealmOverride,
        contentRealmOverride,
      },
    },
    gameEvent: { textHistory: [] },
  }) as unknown as RootState;

describe('realm-override event handlers force-refresh shops (issue #8916)', () => {
  describe('handleOverridePlayerRealm', () => {
    it('force-refreshes every shop when the override raises the effective realm', () => {
      const state = makeState('coreFormation', 'coreFormation', undefined);
      const step: OverridePlayerRealmStep = {
        kind: 'overridePlayerRealm',
        realm: 'pillarCreation',
      };

      forceRefreshAllBuildings.mockClear();
      handleOverridePlayerRealm(state, step);

      expect(forceRefreshAllBuildings).toHaveBeenCalledTimes(1);
      expect(forceRefreshAllBuildings).toHaveBeenCalledWith(state);
    });

    it('does not refresh when the new realm is not higher than the effective one', () => {
      const state = makeState('coreFormation', 'coreFormation', undefined);
      const step: OverridePlayerRealmStep = {
        kind: 'overridePlayerRealm',
        realm: 'qiCondensation',
      };

      forceRefreshAllBuildings.mockClear();
      handleOverridePlayerRealm(state, step);

      expect(forceRefreshAllBuildings).not.toHaveBeenCalled();
    });
  });

  describe('handleSetContentRealmOverride', () => {
    it('force-refreshes every shop when the content override rises', () => {
      const state = makeState('coreFormation', undefined, undefined);
      const step: SetContentRealmOverrideStep = {
        kind: 'setContentRealmOverride',
        realm: 'pillarCreation',
      };

      forceRefreshAllBuildings.mockClear();
      handleSetContentRealmOverride(state, step);

      expect(forceRefreshAllBuildings).toHaveBeenCalledTimes(1);
      expect(forceRefreshAllBuildings).toHaveBeenCalledWith(state);
    });

    it('does not refresh when the new content realm is not higher than the existing override', () => {
      const state = makeState('coreFormation', undefined, 'pillarCreation');
      const step: SetContentRealmOverrideStep = {
        kind: 'setContentRealmOverride',
        realm: 'coreFormation',
      };

      forceRefreshAllBuildings.mockClear();
      handleSetContentRealmOverride(state, step);

      // The handler is gated by `newIndex > currentIndex`, so a downgrade
      // attempt is a no-op and the helper is not called.
      expect(forceRefreshAllBuildings).not.toHaveBeenCalled();
    });
  });
});
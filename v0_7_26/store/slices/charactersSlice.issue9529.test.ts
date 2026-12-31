import { describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '..';
import { aeiMa } from '../../data/characters/aeiMa/aeiMa';
import { aeiMaName } from '../../data/characters/aeiMa/aeiMaFlags';
import { aeiMa3LateDef } from '../../data/characters/aeiMa/definitions/aeiMa3LateDef';
import { jingdiRoostName, shenHendaCityName } from '../../data/locations/locationNames';
import {
  breakParty,
  formParty,
  updateCharacterNotifications,
  updateCharacters,
} from './charactersSlice';
import { setFlags } from './gameDataSlice';
import { updatePlayer } from './playerSlice';
import { changeCurrentLocation, updateLocations } from './locationSlice';
import * as gameFlags from '../../util/getFlags';

/**
 * Regression test for issue #9529:
 * "Aei Ma shows a quest marker however when clicking on her no quests are present."
 *
 * The persisted `characterNotifications` list could carry a stale entry from a
 * prior moment when the character was standing at the location that gated the
 * talk interaction. The list must be recomputed at every point a character's
 * effective location changes (joining or leaving the party, the player moving
 * while the character follows), not only at month advance. The month-end full
 * recompute was already correct; this test exercises the targeted
 * single-character recompute that now fires from `formParty`, `breakParty`,
 * and `changeCurrentLocation`.
 *
 * Aei Ma's aeiMa3LateDef has a `static` location entry at Shen Henda City
 * gated on the Sins of the Father condition. When the Sins condition holds,
 * her effective location is Shen Henda City even if she is not currently
 * following the player, so the talk interaction is reachable and the
 * notification is valid. When she follows the player elsewhere the talk
 * button filters her out, so the notification must drop.
 */

const AEI_MA_3_LATE_DEF_INDEX = aeiMa.definitions.findIndex((def) => def === aeiMa3LateDef);

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  }) as ReturnType<typeof configureStore<RootState>>;

const seedAeiMaAtLate = (
  store: ReturnType<typeof buildStore>,
  options: {
    playerLocation: string;
    /**
     * When true (the default), Aei Ma's def static location at Shen Henda
     * City is active and her notification is reachable. When false, the
     * wander route determines her effective location and the gated talk
     * never matches.
     */
    sinsOfTheFatherActive?: boolean;
  },
) => {
  const sinsActive = options.sinsOfTheFatherActive ?? true;
  const player = store.getState().player.player;
  store.dispatch(
    updatePlayer({
      ...player,
      realm: 'qiCondensation',
      realmProgress: 'Late',
    }),
  );

  store.dispatch(
    setFlags({
      aeiMaUnlocked: 1,
      aeiMaAid: 79,
      month: 210,
      sinsOfTheFatherQuestGiven: sinsActive ? 0 : 1,
      sinsOfTheFatherRescueComplete: 0,
    }),
  );

  store.dispatch(
    updateLocations({
      ...store.getState().location,
      current: options.playerLocation,
    }),
  );

  const state = store.getState();
  store.dispatch(
    updateCharacters({
      characterData: {
        ...state.characters.characterData,
        [aeiMaName]: {
          defIndex: AEI_MA_3_LATE_DEF_INDEX,
          locationCycleIndex: 0,
          locationCountdown: 0,
          didEncounter: false,
          beaten: false,
          doneBreakthroughEncounter: false,
          doneBreakthroughInteraction: false,
          encounterCooldowns: {},
          sparCooldown: 0,
          approval: 4,
          relationshipIndex: 2,
          relationshipPath: 'lovers',
          giftedKeys: [],
          seenRelationshipProgressEvent: false,
          followCooldown: 0,
          challengeCooldown: 0,
          patrolCooldown: 0,
          tradeCooldown: 0,
          customCooldowns: {},
          aidBreakthroughCooldown: 0,
          dualCultivationCooldown: 0,
        },
      },
      characterNotifications: [],
      globalEncounterCooldown: 0,
    }),
  );
};

describe('charactersSlice - targeted recompute on character location change (issue #9529)', () => {
  it('batches targeted notifications with one flags calculation and preserves sequential results', () => {
    const store = buildStore();
    seedAeiMaAtLate(store, { playerLocation: shenHendaCityName });
    store.dispatch(formParty(aeiMaName, 6));
    store.dispatch(
      updateCharacters({
        ...store.getState().characters,
        characterNotifications: ['Other Character', 'Missing Character', aeiMaName],
      }),
    );
    const sequential = configureStore({
      reducer: rootReducer,
      preloadedState: store.getState(),
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
    });
    const flags = vi.spyOn(gameFlags, 'getFlags');
    const changed = vi.fn();
    const unsubscribe = store.subscribe(changed);
    try {
      store.dispatch(updateCharacterNotifications([aeiMaName, 'Missing Character']));
      expect(flags).toHaveBeenCalledTimes(1);
      expect(changed).toHaveBeenCalledTimes(1);
    } finally {
      flags.mockRestore();
      unsubscribe();
    }
    sequential.dispatch(updateCharacterNotifications(aeiMaName));
    sequential.dispatch(updateCharacterNotifications('Missing Character'));
    expect(store.getState().characters).toEqual(sequential.getState().characters);
    expect(store.getState().characters.characterNotifications).toEqual([
      'Other Character',
      aeiMaName,
    ]);
  });

  it('does no flags or store work for an empty party', () => {
    const store = buildStore();
    const before = store.getState();
    const flags = vi.spyOn(gameFlags, 'getFlags');
    try {
      store.dispatch(updateCharacterNotifications([]));
      expect(flags).not.toHaveBeenCalled();
      expect(store.getState()).toBe(before);
    } finally {
      flags.mockRestore();
    }
  });

  it('clears a stale Sins of the Father notification when Aei Ma joins the party at a non-gated location', () => {
    const store = buildStore();
    seedAeiMaAtLate(store, { playerLocation: jingdiRoostName });

    // Seed a stale notification entry as if a previous month had already
    // pushed her. The actual location filter would have rejected it; the
    // stale entry survives on disk until something recomputes.
    store.dispatch(
      updateCharacters({
        ...store.getState().characters,
        characterNotifications: [aeiMaName],
      }),
    );
    expect(store.getState().characters.characterNotifications).toContain(aeiMaName);

    // formParty makes Aei Ma follow the player. Her effective location moves
    // to Jingdi Roost, so the gated talk is no longer reachable on the Talk
    // button. The targeted recompute must drop her.
    store.dispatch(formParty(aeiMaName, 6));

    const notifications = store.getState().characters.characterNotifications;
    expect(notifications).not.toContain(aeiMaName);
  });

  it('restores a valid Sins of the Father notification when Aei Ma leaves the party', () => {
    const store = buildStore();
    // Player at Jingdi Roost, but Aei Ma is not following: her def's static
    // Shen Henda City location is active because the Sins condition holds.
    // The full recompute agrees with that and pushes her.
    seedAeiMaAtLate(store, { playerLocation: jingdiRoostName });

    store.dispatch(updateCharacterNotifications());
    expect(store.getState().characters.characterNotifications).toContain(aeiMaName);

    // formParty makes Aei Ma follow the player at Jingdi Roost. The Talk
    // button cannot offer the gated interaction, so the recompute drops her.
    store.dispatch(formParty(aeiMaName, 6));
    expect(store.getState().characters.characterNotifications).not.toContain(aeiMaName);

    // breakParty restores Aei Ma to her def's static Shen Henda City
    // location. The recompute that fires as part of breakParty must add her
    // back.
    store.dispatch(breakParty(0));

    const notifications = store.getState().characters.characterNotifications;
    expect(notifications).toContain(aeiMaName);
  });

  it('clears a stale Sins of the Father notification when the player travels away from the gated location', () => {
    const store = buildStore();
    seedAeiMaAtLate(store, { playerLocation: shenHendaCityName });

    // Aei Ma is following the player at Shen Henda City. The recompute
    // keeps her in characterNotifications because her effective location
    // matches the gated talk.
    store.dispatch(formParty(aeiMaName, 6));
    expect(store.getState().characters.characterNotifications).toContain(aeiMaName);

    // Simulate the stale entry surviving on disk despite the recompute (for
    // instance, an older save that pre-dates the targeted recompute).
    store.dispatch(
      updateCharacters({
        ...store.getState().characters,
        characterNotifications: [aeiMaName],
      }),
    );

    // The player travels to Jingdi Roost. Aei Ma's effective location
    // changes too (she follows). The targeted recompute that fires from
    // changeCurrentLocation must drop her.
    store.dispatch(changeCurrentLocation(jingdiRoostName));

    const notifications = store.getState().characters.characterNotifications;
    expect(notifications).not.toContain(aeiMaName);
  });

  it('targeted recompute leaves notifications for unrelated characters alone', () => {
    const store = buildStore();
    // Player at Shen Henda City, Aei Ma is following. The gated talk is
    // reachable, so the targeted recompute keeps Aei Ma in the list. This
    // lets us assert the targeted call preserves an unrelated entry.
    seedAeiMaAtLate(store, { playerLocation: shenHendaCityName });
    store.dispatch(formParty(aeiMaName, 6));

    store.dispatch(
      updateCharacters({
        ...store.getState().characters,
        characterNotifications: [aeiMaName, 'Other Character'],
      }),
    );

    store.dispatch(updateCharacterNotifications(aeiMaName));

    const notifications = store.getState().characters.characterNotifications;
    expect(notifications).toContain(aeiMaName);
    expect(notifications).toContain('Other Character');
  });
});

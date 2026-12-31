import { describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '..';
import { aeiMa } from '../../data/characters/aeiMa/aeiMa';
import { aeiMaName } from '../../data/characters/aeiMa/aeiMaFlags';
import { aeiMa3EarlyDef } from '../../data/characters/aeiMa/definitions/aeiMa3EarlyDef';
import { shenHendaCityName } from '../../data/locations/locationNames';
import {
  setBreakthroughInteractionDone,
  updateCharacterNotifications,
  updateCharacters,
} from './charactersSlice';
import { setFlags } from './gameDataSlice';
import { updatePlayer } from './playerSlice';

/**
 * Regression test for issue #8344:
 * "Patreon - Aei Ma exclamation mark on world map/PFP for MO -> QC dialogue lingers"
 *
 * After Aei Ma advances to Qi Condensation (aeiMa3EarlyDef) and the player
 * engages with her MO -> QC breakthrough dialogue, `doneBreakthroughInteraction`
 * is set to true and the breakthrough-specific notification branch in
 * `updateCharacterNotifications` correctly stops pushing her into
 * `characterNotifications`.
 *
 * However, the same def's `talkInteraction` array contains
 * `sinsOfTheFatherInteraction`, whose `notifyCondition: '1'` is permanently
 * true while the Sins of the Father quest is ungiven, AND which is gated to
 * Shen Henda City via `locations: [shenHendaCityName]`.
 *
 * The talk-notification branch in `updateCharacterNotifications` did not mirror
 * the resolver used to build the Talk button, which filters candidates by the
 * location the character is actually standing in. While Aei Ma follows the
 * player she is not in Shen Henda City, so the Talk button never offers Sins of
 * the Father, but the notification branch still matched it and re-added her to
 * `characterNotifications` on every rebuild. Her portrait kept an exclamation
 * mark with no dialogue behind it.
 */

const AEI_MA_3_EARLY_DEF_INDEX = aeiMa.definitions.findIndex((def) => def === aeiMa3EarlyDef);

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  }) as ReturnType<typeof configureStore<RootState>>;

/**
 * Push Aei Ma into aeiMa3EarlyDef by satisfying her def condition and seeding
 * her characterData. The def condition is
 * `(month + aeiMaAid + (realm*12+realmProgress*3)) > 192`, so we set
 * `aeiMaAid` to a large value so the condition trivially passes regardless of
 * the player's calendar/realm.
 *
 * When `following` is true she joins the party, which makes
 * `getCharacterLocation` resolve her to the player's current location instead
 * of her def's static Shen Henda City entry.
 */
const seedAeiMaAtQcEarly = (store: ReturnType<typeof buildStore>, following: boolean) => {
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
      aeiMaAid: 1000,
      month: 0,
    }),
  );

  const state = store.getState();
  store.dispatch(
    updateCharacters({
      characterData: {
        ...state.characters.characterData,
        [aeiMaName]: {
          defIndex: AEI_MA_3_EARLY_DEF_INDEX,
          locationCycleIndex: 0,
          locationCountdown: 0,
          didEncounter: false,
          beaten: false,
          doneBreakthroughEncounter: false,
          doneBreakthroughInteraction: false,
          encounterCooldowns: {},
          sparCooldown: 0,
          approval: 0,
          relationshipIndex: 0,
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
      followingCharacter: following ? aeiMaName : undefined,
      followingRemainingMonths: following ? 12 : undefined,
    }),
  );
};

describe('charactersSlice - updateCharacterNotifications (issue #8344)', () => {
  it('does not notify for a talk interaction gated to a location the character is not in', () => {
    const store = buildStore();
    seedAeiMaAtQcEarly(store, true);

    // Aei Ma is following the player, so she stands wherever the player stands.
    // The player is at the default location (Nine Mountain Sect), and
    // sinsOfTheFatherInteraction is gated to Shen Henda City, so the Talk
    // button cannot offer it.
    expect(store.getState().location.current).not.toBe(shenHendaCityName);

    // Simulate the player having engaged with Aei Ma's MO -> QC breakthrough
    // dialogue (interaction3Breakthrough), which sets
    // doneBreakthroughInteraction to true.
    store.dispatch(setBreakthroughInteractionDone(aeiMaName));

    store.dispatch(updateCharacterNotifications());

    const notifications = store.getState().characters.characterNotifications;
    expect(notifications).not.toContain(aeiMaName);
  });

  it('still notifies while the breakthrough interaction is pending', () => {
    const store = buildStore();
    seedAeiMaAtQcEarly(store, true);

    // doneBreakthroughInteraction stays false, so the breakthrough branch
    // should still notify.
    store.dispatch(updateCharacterNotifications());

    const notifications = store.getState().characters.characterNotifications;
    expect(notifications).toContain(aeiMaName);
  });

  it('notifies when the character stands in the gated location', () => {
    const store = buildStore();
    seedAeiMaAtQcEarly(store, false);
    store.dispatch(setBreakthroughInteractionDone(aeiMaName));

    // Not following, so her def resolves her to the static Shen Henda City
    // entry that is active while the Sins of the Father condition holds. The
    // Talk button offers the interaction there, so the notification is real.
    store.dispatch(updateCharacterNotifications());

    const notifications = store.getState().characters.characterNotifications;
    expect(notifications).toContain(aeiMaName);
  });
});

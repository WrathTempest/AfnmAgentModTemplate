import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { liuFang } from '../../../data/characters/starRaiders/liuFang';
import { zhangMei } from '../../../data/characters/starRaiders/zhangMei';
import { dharmaProtector } from '../../../data/characters/nineMountain/dharmaProtector/sectDharmaProtector';
import { rootReducer } from '../..';
import { getAllPartyMembers } from '../../../util/isCharacterInParty';
import { updateCharacters } from '../charactersSlice';
import { resolveEventFollowerReplacement, startEvent } from './eventSlice';

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

describe('event addFollower party replacement', () => {
  it('pauses a full-party event recruit until a member is dismissed, then resumes', () => {
    const store = makeStore();
    const initialState = store.getState();
    store.dispatch(
      updateCharacters({
        ...initialState.characters,
        followingCharacter: liuFang.name,
        followingRemainingMonths: 5,
      }),
    );

    store.dispatch(
      startEvent({
        player: initialState.player.player,
        gameEvent: {
          location: 'test-location',
          steps: [
            {
              kind: 'addFollower',
              character: zhangMei.name,
              followDef: zhangMei.followInteraction,
            },
            { kind: 'text', text: 'The event continues.' },
          ],
        },
      }),
    );

    const waitingState = store.getState();
    expect(
      waitingState.gameEvent.eventStepStack.at(-1)?.[waitingState.gameEvent.indexStack.at(-1) ?? 0]
        ?.kind,
    ).toBe('addFollower');
    expect(getAllPartyMembers(waitingState.characters).map((member) => member.character)).toEqual([
      liuFang.name,
    ]);

    store.dispatch(resolveEventFollowerReplacement(liuFang.name));

    const resolvedState = store.getState();
    expect(getAllPartyMembers(resolvedState.characters).map((member) => member.character)).toEqual([
      zhangMei.name,
    ]);
    expect(resolvedState.gameEvent.textHistory.at(-1)?.text).toBe('The event continues.');
  });

  it('lets dharma protectors join a full party without pausing (issue #10291)', () => {
    const store = makeStore();
    const initialState = store.getState();
    store.dispatch(
      updateCharacters({
        ...initialState.characters,
        followingCharacter: liuFang.name,
        followingRemainingMonths: 5,
        additionalFollowingCharacters: [{ character: zhangMei.name, remainingMonths: 5 }],
      }),
    );

    store.dispatch(
      startEvent({
        player: initialState.player.player,
        gameEvent: {
          location: 'test-location',
          steps: [
            {
              kind: 'addFollower',
              character: dharmaProtector.name,
              followDef: dharmaProtector.followInteraction,
            },
            { kind: 'text', text: 'The event continues.' },
          ],
        },
      }),
    );

    const state = store.getState();
    expect(getAllPartyMembers(state.characters).map((member) => member.character)).toEqual([
      liuFang.name,
      zhangMei.name,
      dharmaProtector.name,
    ]);
    expect(state.gameEvent.textHistory.at(-1)?.text).toBe('The event continues.');
  });
});

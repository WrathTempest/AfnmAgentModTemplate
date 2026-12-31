import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer, type RootState } from '..';
import { getPartyUpFlag } from '../../util/getPartyUpFlag';
import { advanceCharactersMonth, breakPartyMember, updateCharacters } from './charactersSlice';
import { setFlags } from './gameDataSlice';

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  }) as ReturnType<typeof configureStore<RootState>>;

describe('advanceCharactersMonth - preserves expired additional followers for departure events', () => {
  it('keeps an expired additional follower in place until its departure event dismisses it', () => {
    const store = buildStore();
    const primary = 'Primary Follower';
    const expired = 'Expired Follower';
    const remaining = 'Remaining Follower';

    store.dispatch(
      updateCharacters({
        ...store.getState().characters,
        followingCharacter: primary,
        followingRemainingMonths: 5,
        additionalFollowingCharacters: [
          { character: expired, remainingMonths: 1 },
          { character: remaining, remainingMonths: 2 },
        ],
      }),
    );
    store.dispatch(
      setFlags({
        [getPartyUpFlag(primary)]: 1,
        [getPartyUpFlag(expired)]: 1,
        [getPartyUpFlag(remaining)]: 1,
      }),
    );

    store.dispatch(advanceCharactersMonth());

    expect(store.getState().characters.additionalFollowingCharacters).toEqual([
      { character: expired, remainingMonths: 0 },
      { character: remaining, remainingMonths: 1 },
    ]);
    expect(store.getState().gameData.flags[getPartyUpFlag(expired)]).toBe(1);
    expect(store.getState().gameData.flags[getPartyUpFlag(primary)]).toBe(1);
    expect(store.getState().gameData.flags[getPartyUpFlag(remaining)]).toBe(1);

    store.dispatch(breakPartyMember(expired, 3));

    expect(store.getState().characters.additionalFollowingCharacters).toEqual([
      { character: remaining, remainingMonths: 1 },
    ]);
    expect(store.getState().gameData.flags[getPartyUpFlag(expired)]).toBe(0);
  });
});

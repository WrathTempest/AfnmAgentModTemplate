import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer, type RootState } from '..';
import { mountainGuardian, mountainGuardianName } from '../../data/characters/mountainGuardian';
import { dharmaProtector } from '../../data/characters/nineMountain/dharmaProtector/sectDharmaProtector';
import { advanceCharactersMonth, updateCharacters } from './charactersSlice';

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  }) as ReturnType<typeof configureStore<RootState>>;

describe('advanceCharactersMonth - Mountain Guardian approval (issue #11488)', () => {
  it('does not grant approval to the Mountain Guardian when summoned via the bell', () => {
    expect(mountainGuardian.followInteraction).toBeDefined();
    const store = buildStore();
    const initialState = store.getState();

    store.dispatch(
      updateCharacters({
        ...initialState.characters,
        characterData: {
          ...initialState.characters.characterData,
          [mountainGuardianName]: {
            ...initialState.characters.characterData[mountainGuardianName],
            approval: 0,
          },
        },
        followingCharacter: mountainGuardianName,
        followingRemainingMonths: 6,
      }),
    );

    const beforeApproval = store.getState().characters.characterData[mountainGuardianName]?.approval ?? 0;

    store.dispatch(advanceCharactersMonth());

    const afterApproval = store.getState().characters.characterData[mountainGuardianName]?.approval ?? 0;

    expect(afterApproval).toBe(beforeApproval);
  });

  it('does not grant approval to additional followers without approval progression', () => {
    const store = buildStore();
    const initialState = store.getState();

    store.dispatch(
      updateCharacters({
        ...initialState.characters,
        followingCharacter: 'Pi Lip',
        followingRemainingMonths: 6,
        additionalFollowingCharacters: [
          { character: mountainGuardianName, remainingMonths: 6 },
          { character: dharmaProtector.name, remainingMonths: 6 },
        ],
        characterData: {
          ...initialState.characters.characterData,
          [mountainGuardianName]: {
            ...initialState.characters.characterData[mountainGuardianName],
            approval: 0,
          },
          [dharmaProtector.name]: {
            ...initialState.characters.characterData[dharmaProtector.name],
            approval: 0,
          },
        },
      }),
    );

    store.dispatch(advanceCharactersMonth());

    expect(
      store.getState().characters.characterData[mountainGuardianName]?.approval ?? 0,
    ).toBe(0);
    expect(store.getState().characters.characterData[dharmaProtector.name]?.approval ?? 0).toBe(0);
  });
});

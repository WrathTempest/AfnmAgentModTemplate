import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, test } from 'vitest';
import { rootReducer } from '../../../store';
import { markCharacterBeaten, updateCharacters } from '../../../store/slices/charactersSlice';
import { attemptSpawnCharacterEvent } from '../../../util/attemptSpawnCharacterEvent';
import { nineMountainSectName } from '../../locations/locationNames';
import { shiaoGian } from './shiaoGian';
import { shiaoGianName, shiaoGianUnlocked } from './shiaoGianFlags';
import { shiaoGian2Early } from './definitions/shiaoGian2Early';
import { shiaoGian2Mid } from './definitions/shiaoGian2Mid';
import { shiaoGian2Late } from './definitions/shiaoGian2Late';
import { shiaoGian2LateFlee } from './definitions/shiaoGian2LateFlee';
import { evalExp } from '../../../util/evalExpNoFloor';

const breakthroughEncounters = [
  ['early', shiaoGian2Early],
  ['middle', shiaoGian2Mid],
  ['late', shiaoGian2Late],
  ['final', shiaoGian2LateFlee],
] as const;

describe('Shiao Gian breakthrough encounters', () => {
  test('beating Shiao directly only allows his pending departure encounter', () => {
    const store = configureStore({
      reducer: rootReducer,
      middleware: (defaults) => defaults({ serializableCheck: false, immutableCheck: false }),
    });
    const characters = { ...store.getState().characters };
    markCharacterBeaten(characters, shiaoGianName, undefined);
    const data = characters.characterData[shiaoGianName];
    const attempt = (definition: typeof shiaoGian2Late, hp: number) => {
      const defIndex = shiaoGian.definitions.indexOf(definition);
      store.dispatch(
        updateCharacters({
          ...characters,
          characterData: { [shiaoGianName]: { ...data, defIndex } },
        }),
      );
      const state = store.getState();
      return attemptSpawnCharacterEvent(
        state.player.player,
        state.characters,
        nineMountainSectName,
        { [shiaoGianUnlocked]: 1, hp, maxhp: 1000 },
        store.dispatch,
        1,
        state.fallenStar,
      );
    };

    expect(attempt(shiaoGian2Late, 1000)).toBe(false);
    expect(attempt(shiaoGian2LateFlee, 499)).toBe(false);
    expect(attempt(shiaoGian2LateFlee, 500)).toBe(true);
    expect(store.getState().characters.characterData[shiaoGianName].doneBreakthroughEncounter).toBe(
      true,
    );
  });

  test.each(breakthroughEncounters)(
    'waits for the player to recover before the %s fight',
    (_progress, definition) => {
      const condition = definition.breakthroughEncounter?.condition;
      if (!condition) {
        throw new Error('Missing Shiao Gian breakthrough encounter condition');
      }

      expect(Boolean(evalExp(condition, { hp: 1, maxhp: 1000 }))).toBe(false);
      expect(Boolean(evalExp(condition, { hp: 499, maxhp: 1000 }))).toBe(false);
      expect(Boolean(evalExp(condition, { hp: 500, maxhp: 1000 }))).toBe(true);
    },
  );
});

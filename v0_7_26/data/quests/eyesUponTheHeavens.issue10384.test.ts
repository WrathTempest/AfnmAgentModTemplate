import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '../../store';
import { setFlags } from '../../store/slices/gameDataSlice';
import { addQuest, removeCompletedQuests } from '../../store/slices/questSlice';
import {
  needleFairyDisappearedFlag,
  needleFairyShardFoundFlag,
} from './needleFairysDisappearance/questFlags';
import { eyesUponTheHeavensQuest } from './eyesUponTheHeavens';

const baseFlags = (overrides: Record<string, number>): Record<string, number> => ({
  [needleFairyShardFoundFlag]: 0,
  [needleFairyDisappearedFlag]: 0,
  ...overrides,
});

describe('Eyes Upon the Heavens - issue #10384', () => {
  it('is removed from the journal once the Needle Fairy has been killed', () => {
    const store = configureStore({ reducer: rootReducer });
    store.dispatch(addQuest(eyesUponTheHeavensQuest.name));
    store.dispatch(setFlags(baseFlags({ [needleFairyShardFoundFlag]: 1 })));

    expect(
      store.getState().quests.quests.some((q) => q.name === eyesUponTheHeavensQuest.name),
    ).toBe(true);

    store.dispatch(removeCompletedQuests(store.getState().gameData.flags));

    expect(
      store.getState().quests.quests.some((q) => q.name === eyesUponTheHeavensQuest.name),
    ).toBe(false);
  });

  it('is removed from the journal once the Needle Fairy has disappeared', () => {
    const store = configureStore({ reducer: rootReducer });
    store.dispatch(addQuest(eyesUponTheHeavensQuest.name));
    store.dispatch(setFlags(baseFlags({ [needleFairyDisappearedFlag]: 1 })));

    expect(
      store.getState().quests.quests.some((q) => q.name === eyesUponTheHeavensQuest.name),
    ).toBe(true);

    store.dispatch(removeCompletedQuests(store.getState().gameData.flags));

    expect(
      store.getState().quests.quests.some((q) => q.name === eyesUponTheHeavensQuest.name),
    ).toBe(false);
  });
});

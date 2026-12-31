import { describe, expect, it } from 'vitest';
import {
  battleArtsLearned,
  battleArtsPrepared,
  battlePreparationStepsVersion,
} from '../battle/progressionFlags';
import { getFlags } from '../util/getFlags';
import { enhancedReducer, rootReducer } from './index';

describe('legacy battle preparation migration', () => {
  it('restores saves without battle state or flags and shifts deployment progress only once', () => {
    const savedState = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
    savedState.quests.quests = [
      {
        name: 'Your First Deployment',
        completed: [0, 1, 2, 3],
        seenUpTo: 3,
        killTally: {},
        raidsComplete: 0,
      },
    ];
    savedState.gameEvent.sourceQuest = { name: 'Your First Deployment', index: 3 };
    const legacyState = {
      ...Object.fromEntries(Object.entries(savedState).filter(([key]) => key !== 'battles')),
      gameData: { mapExploration: {} },
    };
    const original = JSON.stringify(legacyState);

    const restored = enhancedReducer(undefined, { type: 'RESTORE_STATE', payload: legacyState });
    expect(restored.battles.formation.units).toEqual([]);
    expect(restored.gameData.flags[battlePreparationStepsVersion]).toBe(1);
    expect(restored.quests.quests[0].completed).toEqual([0, 1, 3, 4]);
    expect(restored.quests.quests[0].seenUpTo).toBe(4);
    expect(restored.gameEvent.sourceQuest?.index).toBe(4);
    const flags = getFlags(restored, {});
    expect(flags[battleArtsLearned]).toBe(0);
    expect(flags[battleArtsPrepared]).toBe(0);
    expect(JSON.stringify(legacyState)).toBe(original);

    const reloaded = enhancedReducer(undefined, { type: 'RESTORE_STATE', payload: restored });
    expect(reloaded.quests.quests[0]).toEqual(restored.quests.quests[0]);
    expect(reloaded.gameEvent.sourceQuest).toEqual(restored.gameEvent.sourceQuest);
  });
});

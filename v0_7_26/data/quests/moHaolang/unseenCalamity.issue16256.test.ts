import { describe, expect, it } from 'vitest';
import { rootReducer } from '../../../store';
import { getQuestCurrentStepIndex } from '../../../store/slices/questSlice';
import { getFlags } from '../../../util/getFlags';
import { migrateVersion } from '../../../util/versionMigrator';
import { jiaohuaLinUnlocked } from '../../characters/jiaohuaLin/jiaohuaLinFlags';
import { mysticalRegionProgress } from '../questFlags';
import { unseenCalamity } from './unseenCalamity';

describe('Unseen Calamity introduction to Jiaohua Lin', () => {
  const initial = rootReducer(undefined, { type: '@@INIT' });
  const flags = getFlags(initial, {});
  const afterMo = {
    name: unseenCalamity.name,
    completed: [0, 1, 2],
    seenUpTo: 3,
    killTally: {},
    raidsComplete: 0,
  };

  it('only directs players to the tomb after a qualifying Mystical Region clear', () => {
    const current = (progress: number, unlocked = 0) =>
      getQuestCurrentStepIndex(afterMo, {
        ...flags,
        realm: flags.coreFormation,
        [mysticalRegionProgress]: progress,
        [jiaohuaLinUnlocked]: unlocked,
      });
    expect(current(flags.qiCondensation)).toBe(3);
    expect(current(flags.coreFormation)).toBe(4);
    expect(current(flags.pillarCreation)).toBe(4);
    expect(current(0, 1)).toBe(5);
  });

  it('preserves the completed conversation and active tomb event across reloads', async () => {
    const saved = structuredClone(initial);
    saved.version.version = '0.7.25';
    saved.quests.quests = [{ ...afterMo, completed: [0, 1, 2, 4], seenUpTo: 5 }];
    saved.gameEvent.sourceQuest = { name: unseenCalamity.name, index: 5 };
    const restored = await migrateVersion(saved, '0.7.25');
    if (!restored) throw new Error('Expected Unseen Calamity progress to migrate.');
    const reloaded = (await migrateVersion(restored, '0.7.25')) ?? restored;
    for (const state of [restored, reloaded]) {
      expect(state.quests.quests[0].completed).toEqual([0, 1, 2, 5]);
      expect(state.quests.quests[0].seenUpTo).toBe(6);
      expect(state.gameEvent.sourceQuest?.index).toBe(6);
    }
  });
});

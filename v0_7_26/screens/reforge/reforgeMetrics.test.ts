import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it, vi } from 'vitest';
import { calamityShard, calamityShardII } from '../../data/items/artefacts/calamityShard';
import { pickaxeHead } from '../../data/items/treasure/pickaxeHead';
import { rootReducer } from '../../store';
import { getFullItem } from '../../util/getFullItem';
import * as metrics from '../../util/playerMetrics';
import { potentialConsume } from './potentialConsume';
import { retargetConsume } from './retargetConsume';
import { upgradeConsume } from './upgradeConsume';

describe('reforge metrics', () => {
  it('distinguishes successful operations and skips ineligible equipment', () => {
    const store = configureStore({
      reducer: rootReducer,
      middleware: (defaults) => defaults({ serializableCheck: false, immutableCheck: false }),
    });
    const add = vi.spyOn(metrics, 'addMetric');
    try {
      const item = getFullItem({ name: calamityShard.name, stacks: 1 });
      const upgrade = getFullItem({ name: calamityShardII.name, stacks: 1 });
      const inventory = { items: [], storage: [] };
      const player = store.getState().player.player;
      const args = [store.dispatch, inventory, player, {}] as const;
      upgradeConsume({ item, upgrade, costItems: [], source: 'inventory' }, ...args);
      potentialConsume({ item, potentialUnlocked: upgrade, costItems: [] }, ...args);
      retargetConsume({ item, retargeted: upgrade, costItems: [] }, ...args);
      potentialConsume(
        { item: pickaxeHead, potentialUnlocked: upgrade, costItems: [] },
        ...args,
      );
      expect(add.mock.calls).toEqual([
        [`equipmentUpgrades/${upgrade.kind}`],
        [`equipmentPotentialUnlocks/${upgrade.kind}`],
        [`equipmentReharmonizations/${upgrade.kind}`],
      ]);
    } finally {
      add.mockRestore();
    }
  });
});

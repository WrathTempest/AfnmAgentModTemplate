import { describe, it, expect } from 'vitest';
import { rarities, Rarity } from '../../../types/rarity';
import { allDelveRewardPools } from './allDelveRewardPools';

// Central regression for issue #8821: every distinct item in every
// `DelveDropPool` must have at least one entry at every rarity tier from its
// natural rarity (lowest entry's rarity) up to the delve's maximum cap
// (`transcendent`). Without this coverage `rollChestItems` (`DelveCompletionStep`)
// prefers the `aboveBase` band once it is non-empty, so any tier with no entry
// permanently drops out of the eligible set as the delve threshold climbs and
// players lose access to that item for the rest of the run lifetime. The
// maintainer's instruction: lower-tier rewards stay in the pool (at higher
// stacks) at higher rarities, with nothing removed entirely. See the
// `shardBulkTiers`, `lowRarityBulkTiers` and `midRarityBulkTiers` arrays in
// `shardPools.ts` / `soulShardMaterialPools.ts` for the implementation
// pattern; the essences in `essencePools.ts` already list every tier outright.
//
// `essencePools.ts` is exempt because each essence already has entries at every
// rarity from `qitouched` through `transcendent` (1, 3, 5, 7, 9 stacks
// respectively). It still satisfies the invariant below so it is included in
// the loop to keep the test exhaustive.

const capRarity: Rarity = 'transcendent';
const capIdx = rarities.indexOf(capRarity);

const naturalRarityIndex = (raritiesPresent: Set<Rarity>): number => {
  let min = Number.POSITIVE_INFINITY;
  for (const r of raritiesPresent) {
    const idx = rarities.indexOf(r);
    if (idx >= 0 && idx < min) min = idx;
  }
  return min;
};

describe('allDelveRewardPools (issue #8821: every item is included at every rarity from its natural up to the cap)', () => {
  for (const pool of Object.values(allDelveRewardPools)) {
    describe(`pool ${pool.id}`, () => {
      // Group entries by name so we can inspect each item's rarity coverage
      // independently of its stack counts. `DelveDropPool` allows multiple
      // entries for the same name (different rarity/stacks combinations).
      const entriesByName = new Map<string, Set<Rarity>>();
      for (const item of pool.items) {
        if (!entriesByName.has(item.name)) entriesByName.set(item.name, new Set());
        entriesByName.get(item.name)!.add(item.rarity);
      }

      // Sanity check: every pool must carry at least one entry, otherwise the
      // loop below trivially passes.
      if (entriesByName.size === 0) {
        it('carries at least one item entry', () => {
          expect(entriesByName.size, `${pool.id} must carry at least one item`).toBeGreaterThan(0);
        });
        return;
      }

      for (const [name, raritiesPresent] of entriesByName.entries()) {
        const naturalIdx = naturalRarityIndex(raritiesPresent);
        it(`${name} has an entry at every rarity from ${rarities[naturalIdx]} up to ${capRarity}`, () => {
          for (let idx = naturalIdx; idx <= capIdx; idx++) {
            const rarity = rarities[idx];
            expect(
              raritiesPresent.has(rarity),
              `${pool.id}.${name} must have a ${rarity} entry so it stays in the eligible band at every threshold (got [${[...raritiesPresent].sort().join(', ')}], natural=${rarities[naturalIdx]})`,
            ).toBe(true);
          }
        });
      }
    });
  }
});

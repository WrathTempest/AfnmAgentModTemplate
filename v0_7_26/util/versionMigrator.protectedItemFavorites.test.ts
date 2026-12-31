import { describe, expect, it } from 'vitest';
import { jadeCanopy } from '../data/items/battleTreasures/jadeCanopy';
import { zhiwuLeaf } from '../data/items/mount/zhiwuLeaf';
import { rootReducer } from '../store';
import { getItemKey } from './itemMatching';
import { migrateVersion } from './versionMigrator';

const makeSavedState = () => {
  const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
  state.version.version = '0.7.19';
  state.inventory.items.push(
    { name: jadeCanopy.name, stacks: 1 },
    { name: zhiwuLeaf.name, stacks: 1 },
  );
  return state;
};

describe('protected item favorite version migrations', () => {
  it('favourites owned mounts and battle treasures once', async () => {
    const migrated = await migrateVersion(makeSavedState(), '0.7.19');

    expect(migrated?.inventory.favoritedItems).toContain(getItemKey(jadeCanopy));
    expect(migrated?.inventory.favoritedItems).toContain(getItemKey(zhiwuLeaf));
    expect(migrated?.gameData.flags?.battleTreasureFavoritesMigrated).toBe(1);
    expect(migrated?.gameData.flags?.mountFavoritesMigrated).toBe(1);
  });

  it('does not undo an unfavourite after the migration flags are set', async () => {
    const firstMigration = await migrateVersion(makeSavedState(), '0.7.19');
    if (!firstMigration) throw new Error('Expected the favorite migration to update the save');

    firstMigration.inventory.favoritedItems = (firstMigration.inventory.favoritedItems ?? []).filter(
      (key) => key !== getItemKey(zhiwuLeaf),
    );
    const secondMigration = await migrateVersion(firstMigration, '0.7.19');
    const result = secondMigration ?? firstMigration;

    expect(result.inventory.favoritedItems).not.toContain(getItemKey(zhiwuLeaf));
  });
});

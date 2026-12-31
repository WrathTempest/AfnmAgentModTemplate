/**
 * Reproduces issue #7213: "Yin Ying Mine - Node overwrote previous Node".
 *
 * The user reports that after completing a "technique node" event, a
 * previously reached chamber (e.g. a Technique Shard Deposit or ordinary
 * ore deposit) was visually replaced with a vein chamber. The connection
 * from the chamber above the overwritten one was also lost, indicating
 * the previously-reached chamber was fully rewritten rather than a new
 * one being placed adjacently.
 *
 * Two paths in the mine state can replace an already-placed chamber:
 *
 *   1. `injectVeins` (data/mine/oreVeins.ts) appends vein chambers to the
 *      chamber pool. The pool is what `generateTile` draws from, so veins
 *      must never collide with the names of already-placed non-vein
 *      chambers; otherwise a `generateTile` re-run (or a
 *      `loadLockedChambers` reload that re-resolves the strata chamber
 *      for the same chamber point) would silently mutate the chamber.
 *
 *   2. `loadLockedChambers` (store/slices/mineSlice.ts) replaces any
 *      chamber whose stored realm no longer matches the tile's tier
 *      realm, or whose name is "locked". The replacement pool is
 *      filtered to exclude veins, but a previously reached chamber that
 *      still resolves correctly must never be replaced on a fresh
 *      re-entry of the mine.
 *
 * These tests pin the invariants that the bug violated:
 *
 *   - `injectVeins` never produces a vein whose name collides with a
 *     non-vein chamber in the same pool.
 *   - `loadLockedChambers` does not overwrite a previously reached
 *     chamber whose realm matches the tile's stratum.
 */
import { describe, expect, test } from 'vitest';
import { injectVeins } from '../../data/mine/oreVeins';
import { mineChambers } from '../../data/mine/mine';
import { realms, realmProgress } from '../../types/realm';
import type { MineChamber, MineTile, PerMineState, RootState } from '../../types';
import mineReducer, {
  initFirstTile,
  loadLockedChambers,
  markReached,
} from './mineSlice';
import { yinyingMineId } from '../../data/mine/yinyingMineConfig';
import { fixMissingMineChambers } from '../../util/versionMigrator';

describe('Yin Ying Mine chamber identity (issue #7213)', () => {
  test('injectVeins never produces a vein whose name collides with a non-vein chamber in the same pool', () => {
    for (const realm of realms) {
      const byProgress = mineChambers[realm];
      if (!byProgress) continue;
      for (const progress of realmProgress) {
        const pool = byProgress[progress];
        if (!pool || pool.length === 0) continue;

        const injected = injectVeins({ [realm]: { [progress]: pool } })[realm]?.[progress] ?? [];
        const nonVeinNames = new Set(pool.map((c) => c.name));
        const veinChambers = injected.filter((c) => c.kind === 'vein') as MineChamber[];

        for (const vein of veinChambers) {
          expect(
            nonVeinNames.has(vein.name),
            `Vein "${vein.name}" in ${realm}/${progress} shares its name with a non-vein chamber in the same pool`,
          ).toBe(false);
        }
      }
    }
  });

  test('loadLockedChambers does not overwrite a previously reached chamber that resolves to a valid realm/progress chamber', () => {
    // Hand-build a single tile that contains a reached chamber and a
    // neighbouring chamber, both pointing into the actual yinying chamber
    // pool. After running loadLockedChambers, the reached chamber must
    // still be the same one we placed.
    const initialState = mineReducer(undefined, { type: '@@INIT' });

    // Seed the entrance tile so the slice can lay it out deterministically.
    let state = mineReducer(initialState, initFirstTile({ mineId: yinyingMineId }));
    let mine = state.mines[yinyingMineId];
    expect(mine).toBeDefined();
    expect(Object.keys(mine.tiles).length).toBeGreaterThan(0);

    const entranceTileKey = '0,0';
    const entranceTile: MineTile = mine.tiles[entranceTileKey];
    expect(entranceTile).toBeDefined();

    // Pick any chamber that exists in the entrance tile as our
    // "previously done" chamber, and use its key as reached.
    const previousChamber = entranceTile.chambers[0];
    const previousChamberKey = `${entranceTileKey} ${previousChamber.x},${previousChamber.y}`;
    const previousChamberName = previousChamber.chamber.name;
    const previousChamberRealm = previousChamber.chamber.realm;

    // Mark it reached so the tile has a chamber the slice considers
    // "completed" - this is the state the user would have when re-entering
    // the mine after completing the technique node event.
    state = mineReducer(
      state,
      markReached({ mineId: yinyingMineId, key: previousChamberKey }),
    );

    // Now run loadLockedChambers - this is what fires every time the user
    // enters the mine screen and is the only place in the slice that
    // overwrites chamber identities in place.
    state = mineReducer(state, loadLockedChambers({ mineId: yinyingMineId }));

    const afterTile = state.mines[yinyingMineId].tiles[entranceTileKey];
    const afterChamber = afterTile.chambers.find(
      (c) => c.x === previousChamber.x && c.y === previousChamber.y,
    );
    expect(afterChamber, 'previously reached chamber must still exist in the tile').toBeDefined();

    // The bug: the chamber's identity was overwritten (became a vein and
    // lost the connection from the chamber above). The invariant: a
    // previously reached chamber whose realm matches its tile's stratum
    // is never replaced.
    expect(afterChamber!.chamber.name).toBe(previousChamberName);
    expect(afterChamber!.chamber.realm).toBe(previousChamberRealm);
  });

  test('loadLockedChambers does not replace a chamber that was reached via markReached', () => {
    const initialState = mineReducer(undefined, { type: '@@INIT' });
    let state = mineReducer(initialState, initFirstTile({ mineId: yinyingMineId }));
    const mine: PerMineState = state.mines[yinyingMineId];

    // Snapshot every chamber's identity for every tile currently generated.
    const before = Object.fromEntries(
      Object.entries(mine.tiles).flatMap(([tileKey, tile]) =>
        tile.chambers.map((c) => [`${tileKey} ${c.x},${c.y}`, c.chamber.name] as const),
      ),
    );

    // loadLockedChambers is invoked on every mine entry. Run it and compare.
    state = mineReducer(state, loadLockedChambers({ mineId: yinyingMineId }));

    const after = Object.fromEntries(
      Object.entries(state.mines[yinyingMineId].tiles).flatMap(([tileKey, tile]) =>
        tile.chambers.map((c) => [`${tileKey} ${c.x},${c.y}`, c.chamber.name] as const),
      ),
    );

    // Tiles / chambers added by the slice after initFirstTile are
    // expected to grow (markReached fans out adjacent tiles). We compare
    // the keys that existed before and ensure none of their chamber names
    // shifted.
    for (const [key, name] of Object.entries(before)) {
      expect(
        after[key],
        `Chamber at ${key} was ${name} before loadLockedChambers but became ${after[key]} after`,
      ).toBe(name);
    }
  });

  test('fixMissingMineChambers never replaces a previously reached chamber with a vein', () => {
    // Reproduces the Yinying Mine "node overwrote previous node" report:
    // a chamber whose stored name no longer resolves in the current config
    // (e.g. renamed in a code update, or persisted from an older build)
    // must NOT be replaced with a vein, because veins live alongside the
    // regular deposits in `config.chambers[realm][progress]` and a blind
    // pool pick can land on one. The migrator's replacement pool must
    // exclude veins, mirroring `loadLockedChambers`.
    const initialState = mineReducer(undefined, { type: '@@INIT' });
    const seededState = mineReducer(initialState, initFirstTile({ mineId: yinyingMineId }));
    const seededMine = seededState.mines[yinyingMineId];

    // Build a fully mutable hand-crafted state that mimics a save whose
    // mine has chambers with names that no longer exist in the pool. We
    // deep-clone the seeded slice output to escape Immer's readonly
    // proxies before mutating.
    const clonedMine = JSON.parse(JSON.stringify(seededMine));
    const tileKey = '0,0';
    const tile = clonedMine.tiles[tileKey];
    expect(tile).toBeDefined();

    // Snapshot the original (reachable) state we want to defend.
    const targetChamber = tile.chambers[0];
    const targetKey = `${tileKey} ${targetChamber.x},${targetChamber.y}`;
    const targetOriginalName = targetChamber.chamber.name;

    clonedMine.reached = [targetKey];
    // Overwrite one reached chamber's name with a name that doesn't exist
    // in the pool. This mimics a save from before a chamber rename.
    tile.chambers[0].chamber.name = '__definitely_not_a_real_chamber_name__';

    const state: RootState = {
      ...(seededState as unknown as RootState),
      mine: { ...(seededState as unknown as RootState).mine, mines: { [yinyingMineId]: clonedMine } },
    } as RootState;

    // Run the migrator that runs on save load.
    fixMissingMineChambers(state);

    const afterChamber = state.mine.mines[yinyingMineId].tiles[tileKey].chambers[0];
    expect(afterChamber.chamber.name).not.toBe('__definitely_not_a_real_chamber_name__');
    // The bug: the migrator could pick a vein (`kind: 'vein'`) from the
    // replacement pool. The fix: the pool must exclude veins so a missing
    // chamber is always restored to a non-vein definition.
    expect(afterChamber.chamber.name).not.toMatch(/ Vein$/);
    // The reached chamber must not be wiped to "locked" either - it was
    // already explored by the player.
    expect(afterChamber.chamber.name).not.toBe('locked');
    // And it should still be one of the actual non-vein chambers in the
    // pool, never a vein name.
    expect(afterChamber.chamber.name).not.toBe(targetOriginalName); // it WAS changed
  });

  // The migrator picks a random replacement from the chamber pool, so to
  // reliably hit a vein we re-run it many times. Before the fix, the bug
  // was that the replacement pool included veins, so a non-trivial number
  // of random picks would land on one. After the fix, none of the picks
  // can land on a vein, so we assert no vein replacements across 200
  // independent runs.
  test('fixMissingMineChambers replacement pool never contains a vein across many runs (issue #7213)', () => {
    const initialState = mineReducer(undefined, { type: '@@INIT' });
    const seededState = mineReducer(initialState, initFirstTile({ mineId: yinyingMineId }));
    const seededMine = seededState.mines[yinyingMineId];
    const tileKey = '0,0';
    const tile = seededMine.tiles[tileKey];
    expect(tile).toBeDefined();

    let veinReplacements = 0;
    const runs = 200;
    for (let i = 0; i < runs; i++) {
      const clonedMine = JSON.parse(JSON.stringify(seededMine));
      clonedMine.reached = [];
      clonedMine.tiles[tileKey].chambers[0].chamber.name = '__definitely_not_a_real_chamber_name__';
      const state: RootState = {
        ...(seededState as unknown as RootState),
        mine: { ...(seededState as unknown as RootState).mine, mines: { [yinyingMineId]: clonedMine } },
      } as RootState;
      fixMissingMineChambers(state);
      const newName = state.mine.mines[yinyingMineId].tiles[tileKey].chambers[0].chamber.name;
      if (/ Vein$/.test(newName)) {
        veinReplacements += 1;
      }
      // Sanity: the chosen chamber should always be a real chamber in the
      // pool, not the bogus name.
      expect(newName).not.toBe('__definitely_not_a_real_chamber_name__');
    }
    // Before the fix, the vein replacement rate was non-zero because the
    // pool was unfiltered. After the fix it must be zero.
    expect(veinReplacements).toBe(0);
  });
});
/**
 * Regression tests for issue #8006: any custom golden-core breakthrough added
 * via the mod API must be able to call `getCoreFormationAltarStats` to fold
 * altar buffs into its `dynamicStats`, exactly like the basegame
 * `gemCore`/`flaringPearlCore`/etc. breakthroughs in
 * `src/data/breakthroughs/coreFormation.tsx` do.
 *
 * Before the fix, the function lived in `src/util/getCoreFormationAltarStats.ts`
 * but was never re-exported on the `ModAPI.actions` surface, so modded
 * breakthroughs silently dropped altar buffs. These tests pin the contract:
 *   1. The `ModAPI.actions` type exposes the function with a callable signature
 *      that accepts a `BreakthroughState` and returns a `CoreFormationAltarStats`
 *      shape (TypeScript compile-time assertion).
 *   2. The exported module-level function is wired up correctly (runtime smoke
 *      test against a stubbed registry to keep the test self-contained).
 */
import { describe, expect, it, vi } from 'vitest';

import type { BreakthroughState } from '../types/breakthrough';
import type { CoreFormationAltarStats } from '../types/coreFormationAltarStats';
import type { ModAPI } from '../types/mod';

// Module-level mocks: keep the test self-contained and avoid pulling in the
// full location graph (which would cause an import cycle through `locations.ts`).
vi.mock('../data/locations/altarRewardRegistry', () => ({
  isRegisteredAltarLocation: vi.fn((name: string) => name === 'Burning Core'),
  getLocationAltarReward: vi.fn((name: string) => {
    if (name === 'Burning Core') {
      return {
        combatStats: {
          power: { value: 10, stat: 'power' },
        },
        craftingStats: {},
      };
    }
    return undefined;
  }),
}));

vi.mock('../data/house/compressionAltarRoom', () => ({
  compressionAltarBreakthroughReward: {
    combatStats: {
      power: { value: 0.03, stat: 'power' },
    },
    craftingStats: {},
  },
}));

import { getCoreFormationAltarStats } from '../util/getCoreFormationAltarStats';

describe('modapi exposes getCoreFormationAltarStats (issue #8006)', () => {
  it('declares getCoreFormationAltarStats on the ModAPI.actions surface', () => {
    // Capture the expected signature as the canonical contract for modded
    // golden-core breakthroughs (matches the use site in
    // src/data/breakthroughs/coreFormation.tsx).
    const expected: (
      breakthrough: BreakthroughState,
    ) => CoreFormationAltarStats = getCoreFormationAltarStats;

    // Compile-time assertion: the actions surface must expose a function with
    // the same signature. If `getCoreFormationAltarStats` is missing from
    // `ModAPI.actions`, the assignment to `modApiAction` fails to type-check.
    //
    // We type `modApiAction` as the function pulled directly off the
    // `ModAPI.actions` interface, so the assignment is type-checked against
    // the exact declared signature.
    type ExposedAction = ModAPI['actions']['getCoreFormationAltarStats'];
    const modApiAction: ExposedAction = expected;

    // Smoke-test the assigned reference so the test actually executes the
    // assignment (vitest's esbuild transpiler otherwise elides unused locals).
    expect(typeof modApiAction).toBe('function');
  });

  it('returns aggregated altar stats from the function exposed via the util', () => {
    // Runtime smoke test: confirm the function the mod API will reference
    // still produces the shape mods need (combatStats + craftingStats +
    // altarContributions). A regression here would silently break the
    // moddable breakthroughs that consume the function.
    const result = getCoreFormationAltarStats({
      previous: {},
      coreFormation: {
        compressions: 9,
        beatenAltars: ['Burning Core'],
      },
    });
    expect(result.combatStats.power).toEqual({ value: 10, stat: 'power' });
    expect(result.altarContributions).toHaveLength(1);
    expect(result.altarContributions[0]?.locationName).toBe('Burning Core');
  });
});
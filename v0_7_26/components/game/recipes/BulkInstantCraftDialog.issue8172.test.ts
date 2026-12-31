/**
 * Tests for issue #8172: "Crafting too many items at once freezes the game for
 * 2+ minutes (200+ years worth)".
 *
 * Background: the bulk instant-craft dialog lets the player pick a `count`
 * (one craft per `days` in-game days) and runs every craft synchronously
 * inside a single reducer pass. Setting the slider to the maximum the player
 * could afford, particularly for long-lived characters whose age cap
 * (lifespan - 20) sat in the centuries, produced multi-minute freezes. The
 * maintainer's chosen mitigation is a hard cap of 3 in-game years per bulk
 * craft.
 *
 * The cap is implemented as a pure helper in `BulkInstantCraftDialog.tsx`.
 * These tests pin that helper so future edits cannot quietly raise or remove
 * it without also updating this test.
 */

import { describe, it, expect } from 'vitest';
import {
  MAX_BULK_CRAFT_YEARS,
  computeBulkCraftYearCap,
} from './bulkCraftYearCap';

describe('BulkInstantCraftDialog bulk-year cap (issue #8172)', () => {
  it('caps at the agreed 3-year maximum', () => {
    expect(MAX_BULK_CRAFT_YEARS).toBe(3);
  });

  it('returns 0 when days is non-positive so the dialog refuses to commit', () => {
    expect(computeBulkCraftYearCap(0)).toBe(0);
    expect(computeBulkCraftYearCap(-1)).toBe(0);
  });

  it('caps a 1-day craft at 3 years worth (1080 crafts)', () => {
    // 3 years * 360 days/year = 1080 days, 1 day per craft => 1080 crafts.
    expect(computeBulkCraftYearCap(1)).toBe(1080);
  });

  it('caps a 30-day craft at 3 years worth (36 crafts)', () => {
    // 1080 / 30 = 36 crafts.
    expect(computeBulkCraftYearCap(30)).toBe(36);
  });

  it('caps a 60-day craft at 3 years worth (18 crafts)', () => {
    // 1080 / 60 = 18 crafts.
    expect(computeBulkCraftYearCap(60)).toBe(18);
  });

  it('floors partial years so the cap is never exceeded', () => {
    // 1080 / 7 = 154.28..., which floors to 154 crafts (154 * 7 = 1078 days,
    // 2 days short of 3 full years). Anything above 154 would cross the cap.
    expect(computeBulkCraftYearCap(7)).toBe(154);
  });

  it('prevents the 200-year freeze even when the underlying cap is huge', () => {
    // The age cap on a long-lived character could previously allow tens of
    // thousands of one-day crafts. The new hard cap must clamp that to 1080.
    expect(computeBulkCraftYearCap(1)).toBeLessThanOrEqual(1080);
  });

  it('total days of the cap never exceed MAX_BULK_CRAFT_YEARS * 360', () => {
    for (const days of [1, 2, 5, 10, 30, 60, 120, 360]) {
      expect(computeBulkCraftYearCap(days) * days).toBeLessThanOrEqual(
        MAX_BULK_CRAFT_YEARS * 360,
      );
    }
  });
});

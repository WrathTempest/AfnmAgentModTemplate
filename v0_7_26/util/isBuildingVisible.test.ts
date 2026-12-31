/**
 * Tests for isBuildingVisible utility.
 *
 * Covers: buildings with no condition, custom conditions, per-type conditions
 * (altar: realm==4, soulShardDelve: realm>=6), and combinations of both.
 */

import { describe, expect, test } from 'vitest';
import { isBuildingVisible } from './isBuildingVisible';
import { BuildingType, LocationBuilding } from '../types/location';

/** Create a minimal LocationBuilding fixture for testing. */
const makeBuilding = (kind: BuildingType, condition?: string): LocationBuilding =>
  ({ kind, condition }) as LocationBuilding;

describe('isBuildingVisible', () => {
  describe('building with no condition and no per-type condition', () => {
    test('cultivation building is always visible', () => {
      expect(isBuildingVisible(makeBuilding('cultivation'), {})).toBe(true);
    });

    test('market building is always visible', () => {
      expect(isBuildingVisible(makeBuilding('market'), {})).toBe(true);
    });

    test('mine building is always visible', () => {
      expect(isBuildingVisible(makeBuilding('mine'), {})).toBe(true);
    });
  });

  describe('custom condition on building', () => {
    test('visible when condition evaluates to true', () => {
      expect(isBuildingVisible(makeBuilding('cultivation', 'x == 1'), { x: 1 })).toBe(true);
    });

    test('not visible when condition evaluates to false', () => {
      expect(isBuildingVisible(makeBuilding('cultivation', 'x == 1'), { x: 0 })).toBe(false);
    });

    test('visible when condition is a numeric expression that is truthy', () => {
      expect(isBuildingVisible(makeBuilding('market', 'realm >= 2'), { realm: 3 })).toBe(true);
    });

    test('not visible when condition references undefined flag (treated as 0)', () => {
      expect(isBuildingVisible(makeBuilding('cultivation', 'x == 1'), {})).toBe(false);
    });
  });

  describe('altar per-type condition (realm == 4)', () => {
    test('visible when realm is exactly 4', () => {
      expect(isBuildingVisible(makeBuilding('altar'), { realm: 4 })).toBe(true);
    });

    test('not visible when realm is less than 4', () => {
      expect(isBuildingVisible(makeBuilding('altar'), { realm: 3 })).toBe(false);
    });

    test('not visible when realm is greater than 4', () => {
      expect(isBuildingVisible(makeBuilding('altar'), { realm: 5 })).toBe(false);
    });

    test('not visible when realm flag is absent (evaluates as 0)', () => {
      expect(isBuildingVisible(makeBuilding('altar'), {})).toBe(false);
    });
  });

  describe('soulShardDelve per-type condition (realm >= 6)', () => {
    test('visible when realm is exactly 6', () => {
      expect(isBuildingVisible(makeBuilding('soulShardDelve'), { realm: 6 })).toBe(true);
    });

    test('visible when realm is greater than 6', () => {
      expect(isBuildingVisible(makeBuilding('soulShardDelve'), { realm: 8 })).toBe(true);
    });

    test('not visible when realm is 5', () => {
      expect(isBuildingVisible(makeBuilding('soulShardDelve'), { realm: 5 })).toBe(false);
    });

    test('not visible when realm flag is absent', () => {
      expect(isBuildingVisible(makeBuilding('soulShardDelve'), {})).toBe(false);
    });
  });

  describe('both custom condition and per-type condition must pass', () => {
    test('altar: both conditions pass → visible', () => {
      expect(
        isBuildingVisible(makeBuilding('altar', 'unlocked == 1'), { realm: 4, unlocked: 1 }),
      ).toBe(true);
    });

    test('altar: custom condition fails, type condition passes → not visible', () => {
      expect(
        isBuildingVisible(makeBuilding('altar', 'unlocked == 1'), { realm: 4, unlocked: 0 }),
      ).toBe(false);
    });

    test('altar: custom condition passes, type condition fails → not visible', () => {
      expect(
        isBuildingVisible(makeBuilding('altar', 'unlocked == 1'), { realm: 3, unlocked: 1 }),
      ).toBe(false);
    });

    test('soulShardDelve: both conditions pass → visible', () => {
      expect(
        isBuildingVisible(makeBuilding('soulShardDelve', 'feature == 1'), {
          realm: 7,
          feature: 1,
        }),
      ).toBe(true);
    });

    test('soulShardDelve: custom condition fails → not visible', () => {
      expect(
        isBuildingVisible(makeBuilding('soulShardDelve', 'feature == 1'), {
          realm: 7,
          feature: 0,
        }),
      ).toBe(false);
    });
  });
});

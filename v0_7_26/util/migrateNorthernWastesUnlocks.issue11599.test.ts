import { describe, expect, it } from 'vitest';

import { wastelandNodes } from '../data/locations/coreFormation/northernWastes';
import {
  discoverUnlockedLocations,
  getExplorationUnlockFlag,
  getNorthernWastesDiscoveryFlag,
} from './locationUtils';
import { migrateNorthernWastesUnlocks } from './migrateNorthernWastesUnlocks';
import type { GameLocation } from '../types/location';

describe('Northern Wastes unlock migration (issue #11599)', () => {
  it('restores a destination whose numbered link changed after the map moved', () => {
    const source = wastelandNodes[0];
    const target = wastelandNodes[11];
    const currentLink = source.unlocks.find((link) => link.location.name === target.name);
    expect(currentLink?.exploration).toBeDefined();
    if (currentLink?.exploration == null) return;

    const destinationFlag = getNorthernWastesDiscoveryFlag(target.name);
    expect(getExplorationUnlockFlag(source, currentLink)).toBe(destinationFlag);
    expect(getExplorationUnlockFlag(source, { ...currentLink, exploration: 99 })).toBe(
      destinationFlag,
    );

    // Before 3262f5f58, exploration2 led to node 11. The current graph gives
    // that link another number, while old saves retain exploration2.
    const flags = { wastelandNode0exploration2: 1 };
    expect(migrateNorthernWastesUnlocks(flags, [], [])).toBe(true);
    expect(flags).toHaveProperty(destinationFlag, 1);

    const unlocked: GameLocation[] = [];
    discoverUnlockedLocations(flags, unlocked);
    expect(unlocked.map((location) => location.name)).toContain(target.name);
    expect(migrateNorthernWastesUnlocks(flags, [], [])).toBe(false);
  });

  it('uses saved location records to resolve an ambiguous numbered flag', () => {
    const source = wastelandNodes[0];
    const currentTarget = source.unlocks.find((link) => link.exploration === 2)?.location.name;
    expect(currentTarget).toBeDefined();
    if (!currentTarget) return;
    expect(currentTarget).not.toBe(wastelandNodes[11].name);

    const flags = { wastelandNode0exploration2: 1 };
    expect(migrateNorthernWastesUnlocks(flags, [], [currentTarget])).toBe(true);
    expect(flags).toHaveProperty(getNorthernWastesDiscoveryFlag(currentTarget), 1);
    expect(flags).not.toHaveProperty(getNorthernWastesDiscoveryFlag(wastelandNodes[11].name));
  });
});

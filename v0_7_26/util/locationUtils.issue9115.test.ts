import { afterEach, describe, expect, it } from 'vitest';

import { rootLocations, registerRootLocation } from '../data/locations/locations';
import {
  heavenlySwordSectName,
  luYuShanEastUpperPassName,
  luYuShanWestUpperPassName,
} from '../data/locations/locationNames';
import type { GameLocation } from '../types/location';
import { discoverUnlockedLocations } from './locationUtils';

const issueRootCondition = 'issue9115HeavenlySwordRoot';

afterEach(() => {
  const rootIndex = rootLocations.findIndex(
    (root) =>
      root.locationName === heavenlySwordSectName && root.condition === issueRootCondition,
  );
  if (rootIndex !== -1) {
    rootLocations.splice(rootIndex, 1);
  }
});

describe('Heavenly Sword Sect discovery (issue #9115)', () => {
  it('reveals both connected upper mountain passes', () => {
    registerRootLocation(heavenlySwordSectName, issueRootCondition);

    const unlockedLocations: GameLocation[] = [];
    discoverUnlockedLocations({ [issueRootCondition]: 1 }, unlockedLocations);

    const unlockedNames = new Set(unlockedLocations.map((location) => location.name));
    expect(unlockedNames).toContain(luYuShanWestUpperPassName);
    expect(unlockedNames).toContain(luYuShanEastUpperPassName);
  });
});

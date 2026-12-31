import { expect, it, vi } from 'vitest';
import type { Breakthrough } from '../../types/breakthrough';
import { realms } from '../../types/realm';

const definitions = vi.hoisted(() => {
  const bodyForging: Breakthrough[] = [];
  return { initialized: false, bodyForging };
});

vi.mock('./bodyForging', () => ({
  get bodyForgingBreakthroughs() {
    if (!definitions.initialized)
      throw new ReferenceError("Cannot access 'bodyForgingBreakthroughs' before initialization");
    return definitions.bodyForging;
  },
}));
vi.mock('./mundane', () => ({ mundaneBreakthroughs: [] }));
vi.mock('./meridianOpening', () => ({ meridianOpeningBreakthroughs: [] }));
vi.mock('./qiCondensation', () => ({ qiCondensationBreakthroughs: [] }));
vi.mock('./coreFormation', () => ({ coreFormationBreakthroughs: [] }));
vi.mock('./pillarCreation', () => ({ pillarCreationBreakthroughs: [] }));
vi.mock('./lifeFlourishing', () => ({ lifeFlourishingBreakthroughs: [] }));

import { breakthroughMap } from './breakthroughs';

it('can initialize the registry before its circularly imported definitions are ready', () => {
  definitions.initialized = true;
  expect(breakthroughMap.bodyForging).toBe(definitions.bodyForging);
  expect(Object.keys(breakthroughMap)).toEqual(realms);
  for (const realm of realms) expect(Array.isArray(breakthroughMap[realm])).toBe(true);
});

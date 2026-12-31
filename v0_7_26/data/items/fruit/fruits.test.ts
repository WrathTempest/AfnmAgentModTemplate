import { describe, it, expect } from 'vitest';
import { fruitsVI } from './fruits';
import { calcAffinityFruitsNeeded } from '../../../util/calcAffinityFruitsNeeded';
import { maxRealmAffinity } from '../../../util/maxRealmAffinity';
import { TechniqueElement } from '../../../types/element';

const zeroAffinities = (): Record<TechniqueElement, number> => ({
  fist: 0,
  blossom: 0,
  weapon: 0,
  cloud: 0,
  blood: 0,
  celestial: 0,
  none: 0,
});

describe('Spirit Ascendance (VI) fruits', () => {
  it('can still be consumed by a player sitting at the previous realm cap', () => {
    // The reported bug: a player at the Pillar Creation cap could not consume
    // a Spirit Ascendance fruit even though it advertises a higher maximum.
    const fistFruit = fruitsVI.find((f) => f.amounts.fist !== undefined)!;
    const affinities = {
      ...zeroAffinities(),
      fist: maxRealmAffinity['pillarCreation'],
    };
    const { needed } = calcAffinityFruitsNeeded([fistFruit], affinities);
    expect(needed.get(fistFruit)).toBeGreaterThan(0);
  });

  it('projects affinity above the previous realm cap when consumed', () => {
    const fistFruit = fruitsVI.find((f) => f.amounts.fist !== undefined)!;
    const affinities = {
      ...zeroAffinities(),
      fist: maxRealmAffinity['pillarCreation'],
    };
    const { projectedAffinities } = calcAffinityFruitsNeeded([fistFruit], affinities);
    expect(projectedAffinities.fist).toBeGreaterThan(maxRealmAffinity['pillarCreation']);
  });
});

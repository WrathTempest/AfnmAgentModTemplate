import { describe, expect, it } from 'vitest';
import type { GameLocation } from '../../types';
import { getZeroDistanceNeighbours } from './getZeroDistanceNeighbours';

const location = (name: string): GameLocation => ({
  name,
  description: '',
  icon: '',
  image: '',
  position: { x: 0, y: 0 },
  unlocks: [],
  buildings: [{ kind: 'cultivation' }],
  size: 'normal',
  screenEffect: 'driftingLeaves',
  music: 'Sect',
  ambience: 'Wind',
});

describe('zero-distance location neighbours', () => {
  it('only includes destinations with an Enter action, respecting building visibility', () => {
    const hub = location('Hub');
    const wilderness = location('Wilderness');
    wilderness.buildings = undefined;
    const empty = location('Empty');
    empty.buildings = [];
    const gated = location('Gated');
    gated.buildings = [{ kind: 'cultivation', condition: 'buildingUnlocked == 1' }];
    const unlocked = [hub, wilderness, empty, gated];
    hub.unlocks = unlocked
      .slice(1)
      .map((destination) => ({ location: destination, distance: 0, condition: '1' }));
    expect(getZeroDistanceNeighbours(hub.name, unlocked, {})).toEqual([hub]);
    expect(getZeroDistanceNeighbours(hub.name, unlocked, { buildingUnlocked: 1 })).toEqual([
      hub,
      gated,
    ]);
  });

  it('includes unlocked outgoing and incoming links, excluding distant and locked locations', () => {
    const hub = location('Hub');
    const mountain = location('Mountain');
    const garden = location('Garden');
    const distant = location('Distant');
    const locked = location('Locked');
    hub.unlocks = [mountain, garden, locked].map((destination) => ({
      location: destination,
      distance: 0,
      condition: '1',
    }));
    hub.unlocks.push({ location: distant, distance: 1, condition: '1' });
    const unlocked = [hub, mountain, garden, distant];
    for (const current of [hub, mountain, garden]) {
      expect(getZeroDistanceNeighbours(current.name, unlocked, {})).toEqual([
        hub,
        mountain,
        garden,
      ]);
    }
    expect(getZeroDistanceNeighbours(distant.name, unlocked, {})).toEqual([distant]);
  });

  it('includes multi-hop destinations while deduplicating links and handling cycles', () => {
    const first = location('First');
    const second = location('Second');
    const third = location('Third');
    first.unlocks = [first, second, second].map((destination) => ({
      location: destination,
      distance: 0,
      condition: '1',
    }));
    second.unlocks = [{ location: third, distance: 0, condition: '1' }];
    third.unlocks = [{ location: first, distance: 0, condition: '1' }];
    expect(getZeroDistanceNeighbours(first.name, [first, second, third], {})).toEqual([
      first,
      second,
      third,
    ]);
  });

  it('traverses locations without buildings but never traverses locked intermediates', () => {
    const branch = location('Branch');
    const city = location('City');
    city.buildings = [];
    const destination = location('Destination');
    branch.unlocks = [{ location: city, distance: 0, condition: '1' }];
    city.unlocks = [{ location: destination, distance: 0, condition: '1' }];
    expect(getZeroDistanceNeighbours(branch.name, [branch, city, destination], {})).toEqual([
      branch,
      destination,
    ]);
    expect(getZeroDistanceNeighbours(branch.name, [branch, destination], {})).toEqual([branch]);
  });
});

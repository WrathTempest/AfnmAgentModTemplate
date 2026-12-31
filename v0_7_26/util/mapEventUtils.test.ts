import { describe, it, expect, vi } from 'vitest';
import type { GameLocation, LocationMapEvent } from '../types/location';

// ---------------------------------------------------------------------------
// Mock the locations module so tests don't depend on full game data.
// ---------------------------------------------------------------------------
vi.mock('../data/locations/locations', () => ({
  locationMap: {
    'Heavenly Peak': {
      name: 'Heavenly Peak',
      mapEvents: [
        { name: 'Market Day', condition: '1' } as LocationMapEvent,
        { name: 'Festival', condition: '1' } as LocationMapEvent,
      ],
    } as Partial<GameLocation>,
    'Empty Ravine': {
      name: 'Empty Ravine',
      // No mapEvents property
    } as Partial<GameLocation>,
  },
}));

import { getMapEventById, getMapEventFromLocationAndId } from './mapEventUtils';

// ---------------------------------------------------------------------------
// getMapEventById
// ---------------------------------------------------------------------------
describe('getMapEventById', () => {
  it('returns the matching event when location and name both exist', () => {
    const result = getMapEventById('Heavenly Peak', 'Market Day');
    expect(result).toBeDefined();
    expect(result!.name).toBe('Market Day');
  });

  it('returns the correct event when multiple events share a location', () => {
    const result = getMapEventById('Heavenly Peak', 'Festival');
    expect(result).toBeDefined();
    expect(result!.name).toBe('Festival');
  });

  it('returns undefined when the event name does not exist in the location', () => {
    const result = getMapEventById('Heavenly Peak', 'Nonexistent Event');
    expect(result).toBeUndefined();
  });

  it('returns undefined when the location does not exist in the map', () => {
    const result = getMapEventById('Ghost Town', 'Market Day');
    expect(result).toBeUndefined();
  });

  it('returns undefined when the location exists but has no mapEvents', () => {
    const result = getMapEventById('Empty Ravine', 'Market Day');
    expect(result).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// getMapEventFromLocationAndId
// ---------------------------------------------------------------------------
describe('getMapEventFromLocationAndId', () => {
  const locationWithEvents: GameLocation = {
    name: 'Test Shrine',
    mapEvents: [
      { name: 'Offering', condition: '1' } as LocationMapEvent,
      { name: 'Pilgrimage', condition: '1' } as LocationMapEvent,
    ],
  } as GameLocation;

  const locationWithoutEvents: GameLocation = {
    name: 'Barren Slope',
  } as GameLocation;

  it('returns the event when the name matches the first entry', () => {
    const result = getMapEventFromLocationAndId(locationWithEvents, 'Offering');
    expect(result).toBeDefined();
    expect(result!.name).toBe('Offering');
  });

  it('returns the correct event when the name matches the second entry', () => {
    const result = getMapEventFromLocationAndId(locationWithEvents, 'Pilgrimage');
    expect(result).toBeDefined();
    expect(result!.name).toBe('Pilgrimage');
  });

  it('returns undefined when the event name is not found', () => {
    const result = getMapEventFromLocationAndId(locationWithEvents, 'Missing Event');
    expect(result).toBeUndefined();
  });

  it('returns undefined when the location has no mapEvents property', () => {
    const result = getMapEventFromLocationAndId(locationWithoutEvents, 'Offering');
    expect(result).toBeUndefined();
  });

  it('returns undefined when mapEvents is an empty array', () => {
    const emptyLocation = {
      name: 'Empty Field',
      mapEvents: [],
    } as unknown as GameLocation;
    const result = getMapEventFromLocationAndId(emptyLocation, 'Offering');
    expect(result).toBeUndefined();
  });
});

import { describe, expect, it } from 'vitest';
import type { HouseBuildingState } from '../types/location';
import type { LocationState } from '../types/reduxState';
import { nineMountainSectName, thirdMountainName } from '../data/locations/locationNames';
import { migrateSectDiscipleRoom } from './migrateSectDiscipleRoom';

const createLocation = (): LocationState => ({
  current: nineMountainSectName,
  locations: {
    [nineMountainSectName]: {
      buildingState: {
        house: {
          kind: 'house',
          houseData: {
            rooms: [
              { name: 'Built', buildingMonths: 0 },
              undefined,
              { name: 'Building', buildingMonths: 2 },
            ],
            densityFormation: { name: 'Formation' },
          },
        },
      },
      currentMapEventName: undefined,
      currentMapEventDuration: 0,
      mapEventCooldown: {},
    },
  },
  visited: [],
  currentLocationLastEvent: undefined,
  currentLocationLastEventCount: 0,
});

describe('disciple room migration', () => {
  it('moves all saved house data intact and redirects a player inside the old house', () => {
    const location = createLocation();
    const original = location.locations[nineMountainSectName].buildingState.house;
    expect(migrateSectDiscipleRoom(location, { inHouse: true })).toBe(true);
    expect(location.locations[thirdMountainName].buildingState.house).toBe(original);
    expect(location.locations[nineMountainSectName].buildingState.house).toBeUndefined();
    expect(location.current).toBe(thirdMountainName);
    expect(migrateSectDiscipleRoom(location, { inHouse: true })).toBe(false);
  });
  it('preserves destination rooms and leaves players outside the house in place', () => {
    const location = createLocation();
    const existing: HouseBuildingState = {
      kind: 'house',
      houseData: { densityFormation: undefined, rooms: [{ name: 'Existing', buildingMonths: 0 }] },
    };
    location.locations[thirdMountainName] = {
      buildingState: { house: existing },
      currentMapEventName: undefined,
      currentMapEventDuration: 0,
      mapEventCooldown: {},
    };
    migrateSectDiscipleRoom(location, { inHouse: false });
    expect(existing.houseData.rooms.map((room) => room?.name)).toEqual([
      'Existing',
      'Built',
      undefined,
      'Building',
    ]);
    expect(existing.houseData.densityFormation?.name).toBe('Formation');
    expect(location.current).toBe(nineMountainSectName);
  });
});

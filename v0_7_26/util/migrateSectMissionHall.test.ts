import { describe, expect, it } from 'vitest';
import { nineMountainSectName, thirdMountainName } from '../data/locations/locationNames';
import type { MissionBuildingState, SectMission } from '../types/location';
import type { LocationState } from '../types/reduxState';
import { migrateSectMissionHall } from './migrateSectMissionHall';

const request: SectMission = {
  quest: 'Saved Request',
  realm: 'bodyForging',
  rarity: 'mundane',
  condition: '1',
};

const createLocation = (): LocationState => ({
  current: nineMountainSectName,
  locations: {
    [nineMountainSectName]: {
      buildingState: {
        mission: {
          kind: 'mission',
          missions: [request],
          accepted: [request],
          craftingMissions: [request],
          craftingAccepted: [request],
          slipMissions: [request],
          slipMissionRefreshKey: 12,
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

describe('sect mission hall migration', () => {
  it('preserves the complete board, redirects players inside the hall and runs only once', () => {
    const location = createLocation();
    const original = location.locations[nineMountainSectName].buildingState.mission;
    expect(migrateSectMissionHall(location, { screen: 'mission' })).toBe(true);
    expect(location.locations[thirdMountainName].buildingState.mission).toBe(original);
    expect(location.locations[nineMountainSectName].buildingState.mission).toBeUndefined();
    expect(location.current).toBe(thirdMountainName);
    expect(migrateSectMissionHall(location, { screen: 'mission' })).toBe(false);
  });

  it('keeps destination requests without duplicates and leaves players outside the hall in place', () => {
    const location = createLocation();
    const otherRequest = { ...request, quest: 'Destination Request' };
    const existing: MissionBuildingState = {
      kind: 'mission',
      missions: [otherRequest, request],
      accepted: [otherRequest],
      craftingMissions: [otherRequest, request],
      craftingAccepted: [otherRequest],
    };
    location.locations[thirdMountainName] = {
      buildingState: { mission: existing },
      currentMapEventName: undefined,
      currentMapEventDuration: 0,
      mapEventCooldown: {},
    };
    migrateSectMissionHall(location, { screen: 'location' });
    const updated = location.locations[thirdMountainName].buildingState.mission;
    expect(updated).toEqual({
      ...existing,
      accepted: [otherRequest, request],
      craftingAccepted: [otherRequest, request],
      slipMissions: [request],
      slipMissionRefreshKey: 12,
    });
    expect(location.current).toBe(nineMountainSectName);
  });
});

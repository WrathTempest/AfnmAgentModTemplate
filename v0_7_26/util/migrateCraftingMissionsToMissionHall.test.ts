import { describe, expect, it } from 'vitest';
import type { CraftingMission } from '../types/location';
import type { LocationState, ScreenState } from '../types/reduxState';
import { migrateCraftingMissionsToMissionHall } from './migrateCraftingMissionsToMissionHall';

const craftingMission: CraftingMission = {
  realm: 'bodyForging',
  rarity: 'mundane',
  quest: 'Craft: Test Recipe',
  condition: '1',
};

const createLocation = (): LocationState => ({
  current: 'Nine Mountain Sect',
  locations: {
    'Nine Mountain Sect': {
      buildingState: {
        mission: { kind: 'mission', missions: [], accepted: [] },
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

describe('crafting mission save migration', () => {
  it('moves old crafting offers and accepted requests into the mission state once', () => {
    const location = createLocation();
    const screen: ScreenState = { screen: 'mission' };
    Reflect.set(location.locations['Nine Mountain Sect'].buildingState, 'craftingHall', {
      kind: 'craftingHall',
      missions: [craftingMission],
      accepted: [craftingMission],
    });

    expect(migrateCraftingMissionsToMissionHall(location, screen)).toBe(true);
    const mission = location.locations['Nine Mountain Sect'].buildingState.mission;
    expect(mission?.kind).toBe('mission');
    if (mission?.kind !== 'mission') throw new Error('Missing mission state');
    expect(mission.craftingMissions).toEqual([craftingMission]);
    expect(mission.craftingAccepted).toEqual([craftingMission]);
    expect(location.locations['Nine Mountain Sect'].buildingState).not.toHaveProperty(
      'craftingHall',
    );
    expect(migrateCraftingMissionsToMissionHall(location, screen)).toBe(false);
  });

  it('keeps newer mission state and redirects a saved crafting hall screen', () => {
    const location = createLocation();
    const mission = location.locations['Nine Mountain Sect'].buildingState.mission;
    if (mission?.kind !== 'mission') throw new Error('Missing mission state');
    mission.craftingMissions = [craftingMission];
    mission.craftingAccepted = [];
    Reflect.set(location.locations['Nine Mountain Sect'].buildingState, 'craftingHall', {
      kind: 'craftingHall',
      missions: [],
      accepted: [craftingMission],
    });
    const screen: ScreenState = { screen: 'mission' };
    Reflect.set(screen, 'screen', 'craftingHall');

    expect(migrateCraftingMissionsToMissionHall(location, screen)).toBe(true);
    expect(screen.screen).toBe('mission');
    const updatedMission = location.locations['Nine Mountain Sect'].buildingState.mission;
    expect(updatedMission?.kind).toBe('mission');
    if (updatedMission?.kind !== 'mission') throw new Error('Missing updated mission state');
    expect(updatedMission.craftingMissions).toEqual([craftingMission]);
    expect(updatedMission.craftingAccepted).toEqual([]);
  });
});

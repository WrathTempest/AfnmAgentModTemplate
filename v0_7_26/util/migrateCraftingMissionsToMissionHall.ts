import type { CraftingMission, MissionBuildingState } from '../types/location';
import type { LocationState, ScreenState } from '../types/reduxState';

interface LegacyCraftingMissionState {
  kind: 'craftingHall';
  missions: CraftingMission[];
  accepted: CraftingMission[];
}

const isLegacyCraftingMissionState = (value: unknown): value is LegacyCraftingMissionState =>
  typeof value === 'object' &&
  value !== null &&
  'kind' in value &&
  value.kind === 'craftingHall' &&
  'missions' in value &&
  Array.isArray(value.missions) &&
  'accepted' in value &&
  Array.isArray(value.accepted);

export const migrateCraftingMissionsToMissionHall = (
  location: LocationState,
  screen: ScreenState,
): boolean => {
  let changed = false;
  for (const contents of Object.values(location.locations)) {
    const oldState: unknown = contents.buildingState?.craftingHall;
    if (!isLegacyCraftingMissionState(oldState)) continue;

    const existing = contents.buildingState.mission;
    const missionState: MissionBuildingState =
      existing?.kind === 'mission' ? existing : { kind: 'mission', missions: [], accepted: [] };
    contents.buildingState = {
      ...contents.buildingState,
      mission: {
        ...missionState,
        craftingMissions: missionState.craftingMissions ?? oldState.missions,
        craftingAccepted: missionState.craftingAccepted ?? oldState.accepted,
      },
    };
    delete contents.buildingState.craftingHall;
    changed = true;
  }

  if (String(screen.screen) === 'craftingHall') {
    screen.screen = 'mission';
    changed = true;
  }
  if (String(screen.previousScreen) === 'craftingHall') {
    screen.previousScreen = 'mission';
    changed = true;
  }
  return changed;
};

import { nineMountainSectName, thirdMountainName } from '../data/locations/locationNames';
import type { LocationState, ScreenState } from '../types/reduxState';

/** Preserve the mission board and accepted requests when moving the sect hall. */
export const migrateSectMissionHall = (location: LocationState, screen: ScreenState): boolean => {
  const oldContents = location.locations[nineMountainSectName];
  const oldMission = oldContents?.buildingState?.mission;
  if (oldMission?.kind !== 'mission') return false;

  const target = location.locations[thirdMountainName] ?? {
    buildingState: {},
    currentMapEventName: undefined,
    currentMapEventDuration: 0,
    mapEventCooldown: {},
  };
  const existing = target.buildingState.mission;
  if (existing?.kind === 'mission') {
    const mergeRequests = <T extends { quest: string }>(current: T[], previous: T[]): T[] => [
      ...current,
      ...previous.filter((entry) => !current.some((other) => other.quest === entry.quest)),
    ];
    target.buildingState.mission = {
      ...oldMission,
      ...existing,
      missions: mergeRequests(existing.missions, oldMission.missions),
      accepted: mergeRequests(existing.accepted, oldMission.accepted),
      craftingMissions: mergeRequests(
        existing.craftingMissions ?? [],
        oldMission.craftingMissions ?? [],
      ),
      craftingAccepted: mergeRequests(
        existing.craftingAccepted ?? [],
        oldMission.craftingAccepted ?? [],
      ),
      slipMissions: existing.slipMissions ?? oldMission.slipMissions,
      slipMissionRefreshKey: existing.slipMissionRefreshKey ?? oldMission.slipMissionRefreshKey,
    };
  } else {
    target.buildingState.mission = oldMission;
  }
  location.locations[thirdMountainName] = target;
  delete oldContents.buildingState.mission;

  if (location.current === nineMountainSectName && screen.screen === 'mission') {
    location.current = thirdMountainName;
  }
  return true;
};

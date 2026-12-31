import { nineMountainSectName, thirdMountainName } from '../data/locations/locationNames';
import type { HouseState, LocationState } from '../types/reduxState';

/** Move the saved house intact, including rooms under construction and its formation. */
export const migrateSectDiscipleRoom = (location: LocationState, house: HouseState): boolean => {
  const oldContents = location.locations[nineMountainSectName];
  const oldHouse = oldContents?.buildingState?.house;
  if (oldHouse?.kind !== 'house') return false;

  const target = location.locations[thirdMountainName] ?? {
    buildingState: {},
    currentMapEventName: undefined,
    currentMapEventDuration: 0,
    mapEventCooldown: {},
  };
  const existingHouse = target.buildingState.house;
  if (existingHouse?.kind === 'house') {
    // Preserve both lists if a save already has rooms at the destination.
    existingHouse.houseData.rooms.push(...oldHouse.houseData.rooms);
    existingHouse.houseData.densityFormation ??= oldHouse.houseData.densityFormation;
  } else {
    target.buildingState.house = oldHouse;
  }
  location.locations[thirdMountainName] = target;
  delete oldContents.buildingState.house;

  if (location.current === nineMountainSectName && house.inHouse) {
    location.current = thirdMountainName;
  }
  return true;
};

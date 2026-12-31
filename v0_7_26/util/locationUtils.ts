import { ConditionalLink, ExplorationLink, GameLocation } from '../types/location';
import { evalExp } from './evalExpNoFloor';
import { locationMap, rootLocations } from '../data/locations/locations';
import {
  southernWasteEntrance,
  wastelandNodes,
} from '../data/locations/coreFormation/northernWastes';

const northernWastesSourceNames = new Set([
  southernWasteEntrance.name,
  ...wastelandNodes.map((location) => location.name),
]);
const northernWastesDiscoveryPrefix = 'northernWastesDiscovered:';

export const getNorthernWastesDiscoveryFlag = (locationName: string): string =>
  northernWastesDiscoveryPrefix + locationName;

export const getExplorationUnlockFlag = (
  location: GameLocation,
  child: ExplorationLink,
): string => {
  if (northernWastesSourceNames.has(location.name)) {
    return getNorthernWastesDiscoveryFlag(child.location.name);
  }
  return location.name.replaceAll(' ', '') + 'exploration' + child.exploration;
};

/**
 * Recursively discovers all unlocked locations starting from a given location.
 * This traverses the location graph following both exploration links (that have been unlocked)
 * and conditional links (whose conditions are met).
 *
 * @param location - The location to start discovery from
 * @param flags - The current flags record
 * @param unlocked - Array to populate with discovered locations
 * @param added - Set to track already-added locations (prevents cycles)
 */
const discoverFromLocation = (
  location: GameLocation,
  flags: Record<string, number>,
  unlocked: GameLocation[],
  added: Set<string>,
) => {
  if (added.has(location.name)) {
    return;
  }
  added.add(location.name);

  unlocked.push(location);

  const unlocks = location.unlocks ?? [];
  const explorationLinks: ExplorationLink[] = unlocks.filter(
    (e): e is ExplorationLink => e != null && e.exploration != null,
  );
  const conditionLinks: ConditionalLink[] = unlocks.filter(
    (e): e is ConditionalLink => e != null && e.exploration == null,
  );

  for (const child of explorationLinks) {
    if (
      flags[getExplorationUnlockFlag(location, child)] &&
      (!child.condition || evalExp(child.condition, flags))
    ) {
      discoverFromLocation(child.location, flags, unlocked, added);
    }
  }

  for (const child of conditionLinks) {
    if (evalExp(child.condition, flags)) {
      discoverFromLocation(child.location, flags, unlocked, added);
    }
  }
};

/**
 * Discovers all unlocked locations from all root locations whose conditions are met.
 *
 * Root locations define entry points for location discovery. Each root with a passing
 * condition will have its entire location tree discovered. Roots not connected by paths
 * can only be traveled to via transport seals or event steps.
 *
 * @param flags - The current flags record
 * @param unlocked - Array to populate with discovered locations
 */
export const discoverUnlockedLocations = (
  flags: Record<string, number>,
  unlocked: GameLocation[],
) => {
  const added = new Set<string>();

  for (const root of rootLocations) {
    const location = locationMap[root.locationName];
    if (location && evalExp(root.condition, flags)) {
      discoverFromLocation(location, flags, unlocked, added);
    }
  }

  // A discovered Wasteland destination remains visible even if later map
  // position changes remove the route that originally revealed it.
  for (const flag of Object.keys(flags)) {
    if (!flag.startsWith(northernWastesDiscoveryPrefix) || !flags[flag]) continue;
    const location = locationMap[flag.slice(northernWastesDiscoveryPrefix.length)];
    if (location) discoverFromLocation(location, flags, unlocked, added);
  }
};

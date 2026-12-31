import { legacyNorthernWastesUnlocks } from '../data/locations/coreFormation/legacyNorthernWastesUnlocks';
import {
  southernWasteEntrance,
  wastelandNodes,
} from '../data/locations/coreFormation/northernWastes';
import { getNorthernWastesDiscoveryFlag } from './locationUtils';

/** Convert numbered Wasteland links into destination-based discovery flags. */
export const migrateNorthernWastesUnlocks = (
  flags: Record<string, number>,
  visited: string[],
  knownLocations: string[],
): boolean => {
  const sources = [southernWasteEntrance, ...wastelandNodes];
  const destinations = new Set(sources.map((location) => location.name));
  const legacyTargets = new Map<string, Set<string>>();

  const addLegacyTarget = (source: string, exploration: number, target: string): void => {
    const flag = source.replaceAll(' ', '') + 'exploration' + exploration;
    let targets = legacyTargets.get(flag);
    if (!targets) {
      targets = new Set<string>();
      legacyTargets.set(flag, targets);
    }
    targets.add(target);
    destinations.add(target);
  };

  for (const source of sources) {
    for (const link of source.unlocks) {
      if (link.exploration != null) {
        addLegacyTarget(source.name, link.exploration, link.location.name);
      }
    }
  }

  // The same number may identify a different destination before and after
  // 3262f5f58. Save versions cannot distinguish when an individual link was
  // unlocked, so retain both candidates until comparing saved location state.
  for (const [source, targets] of Object.entries(legacyNorthernWastesUnlocks)) {
    targets.forEach((target, index) => {
      if (target) addLegacyTarget(source, index + 1, target);
    });
  }

  const recordedLocations = new Set([...visited, ...knownLocations]);
  let changed = false;
  const discover = (name: string): void => {
    const flag = getNorthernWastesDiscoveryFlag(name);
    if (!flags[flag]) {
      flags[flag] = 1;
      changed = true;
    }
  };

  for (const [flag, targets] of legacyTargets) {
    if (flags[flag]) {
      const recordedTargets = [...targets].filter((target) => recordedLocations.has(target));
      for (const target of recordedTargets.length > 0 ? recordedTargets : targets) discover(target);
    }
  }

  for (const name of recordedLocations) {
    if (destinations.has(name)) discover(name);
  }

  return changed;
};

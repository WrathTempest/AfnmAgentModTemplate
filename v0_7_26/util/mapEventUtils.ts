import { GameLocation, LocationMapEvent } from '../types/location';
import { locationMap } from '../data/locations/locations';
import type { LocationContentsState } from '../types/reduxState';
import { evalExp } from './evalExpNoFloor';

export function getActiveMapEvents(
  locationName: string,
  contents: LocationContentsState | undefined,
  newlySpawnedOnly = false,
  flags?: Record<string, number>,
): LocationMapEvent[] {
  if (!contents) return [];
  const active = contents.activeMapEvents ??
    (contents.currentMapEventName
      ? [{ name: contents.currentMapEventName, duration: contents.currentMapEventDuration }]
      : []);
  return active.flatMap(({ name, duration }) => {
    const event = getMapEventById(locationName, name);
    return event &&
      (!newlySpawnedOnly || duration === 0) &&
      (!flags || evalExp(event.condition, flags))
      ? [event]
      : [];
  });
}

/** Recent trials get less weight, and an active trial cannot be selected again. */
export function selectMapEvent(
  location: GameLocation,
  contents: LocationContentsState,
  flags: Record<string, number>,
  random: number,
): LocationMapEvent | undefined {
  const active = new Set(contents.activeMapEvents?.map((event) => event.name));
  const history = contents.mapEventHistory ?? [];
  const candidates = (location.mapEvents ?? []).filter(
    (event) => !active.has(event.name) && evalExp(event.condition, flags),
  ).map((event) => {
    const recency = history.indexOf(event.name);
    return { event, weight: recency < 0 ? 2 : recency === 0 ? 0.15 : 0.5 };
  });
  let remaining = random * candidates.reduce((total, candidate) => total + candidate.weight, 0);
  for (const candidate of candidates) {
    remaining -= candidate.weight;
    if (remaining < 0) return candidate.event;
  }
  return candidates.at(-1)?.event;
}

export function getMapEventById(
  locationName: string,
  eventName: string,
): LocationMapEvent | undefined {
  const location = locationMap[locationName];
  if (!location || !location.mapEvents) {
    return undefined;
  }

  return location.mapEvents.find((event) => event.name === eventName);
}

export function getMapEventFromLocationAndId(
  location: GameLocation,
  eventName: string,
): LocationMapEvent | undefined {
  if (!location.mapEvents) {
    return undefined;
  }

  return location.mapEvents.find((event) => event.name === eventName);
}

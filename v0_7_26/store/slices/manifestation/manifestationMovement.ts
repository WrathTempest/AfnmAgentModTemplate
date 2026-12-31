import type { ManifestationRng } from '../../../data/manifestation/actions/actionTypes';
import type { GameLocation } from '../../../types/location';
import type { Character, CharacterRelationship } from '../../../types/character';
import type { ManifestationAspect, ManifestationState } from '../../../types/breakthrough';
import type { FallenStarState } from '../../../types/reduxState';
import { FOCUS_BIAS_FOCUSED, FOCUS_BIAS_OTHER } from '../../../data/life/manifestationAspects';
import { dijkstra } from '../../../util/dijkstra';

export interface CharacterAtLocation {
  character: Character;
  relationship: CharacterRelationship;
  locationName: string;
}

const isSettlement = (location: GameLocation): boolean => {
  if (!location.buildings) return false;
  return location.buildings.some(
    (b) =>
      b.kind === 'market' ||
      b.kind === 'mission' ||
      b.kind === 'guild' ||
      b.kind === 'requestBoard' ||
      b.kind === 'favourExchange',
  );
};

const distance = (a: GameLocation, b: GameLocation): number =>
  Math.hypot(a.position.x - b.position.x, a.position.y - b.position.y);

/**
 * Aspect-specific candidate pools. Each returns up to N candidate locations
 * the manifestation could move to if it pursues that aspect this month.
 */
const candidatesForCreativity = (
  current: GameLocation,
  discovered: GameLocation[],
): GameLocation[] => {
  const settlements = discovered.filter(isSettlement);
  if (settlements.length === 0) return [];
  const sorted = [...settlements].sort((a, b) => distance(current, a) - distance(current, b));
  // Take the current location if it's a settlement, nearest settlement, and one other
  const result: GameLocation[] = [];
  if (isSettlement(current)) result.push(current);
  for (const s of sorted) {
    if (!result.includes(s)) result.push(s);
    if (result.length >= 4) break;
  }
  return result;
};

const candidatesForEmpathy = (
  current: GameLocation,
  discovered: GameLocation[],
  characters: CharacterAtLocation[],
): GameLocation[] => {
  const friendlyLocations = new Set<string>();
  for (const c of characters) {
    if (c.relationship === 'Hostile') continue;
    friendlyLocations.add(c.locationName);
  }
  const candidates = discovered.filter((l) => friendlyLocations.has(l.name));
  if (candidates.length === 0) return [];
  // Prefer locations that ARE NOT the current location (move to someone new)
  const others = candidates.filter((l) => l.name !== current.name);
  if (others.length === 0) return candidates;
  return others;
};

const threatLevel = (location: GameLocation, fallenStar: FallenStarState): number => {
  const enemies = location.enemies?.length ?? 0;
  const star = fallenStar.activeSites[location.name];
  const starBoost = star ? (100 - star.remainingThreatPercentage) / 10 : 0;
  return enemies + starBoost;
};

interface AgencyPickResult {
  candidates: GameLocation[];
  /** True when this is the "return to heal" branch and should teleport instantly. */
  teleport: boolean;
}

const candidatesForAgency = (
  current: GameLocation,
  discovered: GameLocation[],
  fallenStar: FallenStarState,
  rng: ManifestationRng,
): AgencyPickResult => {
  // 20% chance: reset to nearest settlement to heal up. Teleports.
  if (rng.next() < 0.2) {
    const settlements = discovered.filter(isSettlement);
    if (settlements.length > 0) {
      const sorted = [...settlements].sort((a, b) => distance(current, a) - distance(current, b));
      return { candidates: [sorted[0]], teleport: true };
    }
  }
  // Otherwise pick from dangerous locations weighted toward higher threat
  const dangerous = discovered
    .map((l) => ({ location: l, threat: threatLevel(l, fallenStar) }))
    .filter((e) => e.threat > 0);
  if (dangerous.length === 0) return { candidates: [], teleport: false };
  dangerous.sort((a, b) => b.threat - a.threat);
  return { candidates: dangerous.slice(0, 5).map((e) => e.location), teleport: false };
};

export interface PickMovementArgs {
  manifestation: ManifestationState;
  discovered: GameLocation[];
  characters: CharacterAtLocation[];
  fallenStar: FallenStarState;
  rng: ManifestationRng;
}

export interface PickedDestination {
  destination: GameLocation;
  aspect: ManifestationAspect;
  /** True when the destination should be reached instantly (heal-reset). */
  teleport: boolean;
}

/**
 * Pick the manifestation's destination for the new month.
 *
 * Returns null if no candidate is available across all three aspects;
 * caller should treat that as "stay put" and log an idle entry.
 */
export const pickManifestationDestination = ({
  manifestation,
  discovered,
  characters,
  fallenStar,
  rng,
}: PickMovementArgs): PickedDestination | null => {
  const currentLocation = discovered.find((l) => l.name === manifestation.locationName);
  if (!currentLocation) {
    // The manifestation is somewhere undiscovered or stale; reset to the
    // first discovered location.
    if (discovered.length > 0) {
      return { destination: discovered[0], aspect: manifestation.focus, teleport: true };
    }
    return null;
  }

  const agencyPick = candidatesForAgency(currentLocation, discovered, fallenStar, rng);
  // Build aspect-keyed candidate pools.
  const pools: Record<ManifestationAspect, GameLocation[]> = {
    creativity: candidatesForCreativity(currentLocation, discovered),
    empathy: candidatesForEmpathy(currentLocation, discovered, characters),
    agency: agencyPick.candidates,
  };

  const aspects: ManifestationAspect[] = ['creativity', 'empathy', 'agency'];

  // Weighted pick by focus bias. Roll until a non-empty pool is found.
  const tryOrder: ManifestationAspect[] = [];
  const focusedRoll = rng.next();
  let cum = 0;
  for (const a of aspects) {
    const weight = a === manifestation.focus ? FOCUS_BIAS_FOCUSED : FOCUS_BIAS_OTHER;
    cum += weight;
    if (focusedRoll < cum && !tryOrder.includes(a)) {
      tryOrder.push(a);
      break;
    }
  }
  // Fall through ordering: focused first, then the other two
  if (!tryOrder.includes(manifestation.focus)) tryOrder.unshift(manifestation.focus);
  for (const a of aspects) {
    if (!tryOrder.includes(a)) tryOrder.push(a);
  }

  for (const aspect of tryOrder) {
    const pool = pools[aspect];
    if (pool.length === 0) continue;
    const teleport = aspect === 'agency' && agencyPick.teleport;
    const pick = pool[rng.nextInt(0, pool.length - 1)];
    // If the manifestation has parked here too long, force a different choice when possible
    if (pick.name === manifestation.locationName && manifestation.monthsAtLocation >= 2) {
      const others = pool.filter((l) => l.name !== manifestation.locationName);
      if (others.length > 0) {
        return {
          destination: others[rng.nextInt(0, others.length - 1)],
          aspect,
          teleport,
        };
      }
    }
    return { destination: pick, aspect, teleport };
  }

  return null;
};

/**
 * Compute the next-hop location toward `destination` using dijkstra over
 * the undirected location graph, constrained to discovered locations.
 *
 * Returns the destination itself when already adjacent, or null when no
 * path exists / from === destination.
 */
export const nextHopTowards = (
  from: GameLocation,
  destination: GameLocation,
  discovered: GameLocation[],
): GameLocation | null => {
  if (from.name === destination.name) return null;
  const discoveredSet = new Set(discovered.map((l) => l.name));
  const result = dijkstra<GameLocation>(
    from,
    destination,
    (node) => node.name,
    (node) => {
      const neighbours: { node: GameLocation; distance: number }[] = [];
      // Outbound from current
      for (const link of node.unlocks) {
        if (!discoveredSet.has(link.location.name)) continue;
        neighbours.push({ node: link.location, distance: link.distance });
      }
      // Inbound: scan all discovered locations whose unlocks reach this one
      for (const other of discovered) {
        if (other.name === node.name) continue;
        for (const link of other.unlocks) {
          if (link.location.name === node.name) {
            neighbours.push({ node: other, distance: link.distance });
            break;
          }
        }
      }
      return neighbours;
    },
  );
  if (!result.success || result.path.length < 2) return null;
  return result.path[1];
};

import type { Translatable } from '../../../types/translatable';
import { realms, type Realm } from '../../../types/realm';
import { computeSuccessProbability } from '../../life/manifestationAspects';
import {
  buildingTypeToName,
  type LocationBuilding,
  type GameLocation,
} from '../../../types/location';
import type { ManifestationActionContext } from './actionTypes';

/** Capitalise the first letter of a string. */
export const ucFirst = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Find a building of a specific kind on a location, narrowed to that kind. */
export const findBuilding = <K extends LocationBuilding['kind']>(
  location: GameLocation,
  kind: K,
): Extract<LocationBuilding, { kind: K }> | undefined => {
  return location.buildings?.find((b) => b.kind === kind) as
    | Extract<LocationBuilding, { kind: K }>
    | undefined;
};

/** Resolve the human-readable name of a building by its kind. */
export const buildingNameFor = (
  building: { kind: LocationBuilding['kind'] },
  fallback: string,
): string => buildingTypeToName[building.kind] || fallback;

/** Realm index in the canonical realm list. Defaults to mundane (0). */
export const realmIndex = (realm: Realm | undefined): number => {
  if (!realm) return realms.indexOf('mundane');
  return realms.indexOf(realm);
};

/** Pick a random element from an array (returns null when empty). */
export const pickFrom = <T,>(
  rng: { nextInt(min: number, max: number): number },
  arr: T[],
): T | null => {
  if (arr.length === 0) return null;
  return arr[rng.nextInt(0, arr.length - 1)];
};

const getTextKey = (t: Translatable): string | undefined => {
  if (typeof t === 'string') return t;
  if ('_plural' in t) return t.one;
  return t.key;
};

/**
 * Pick one of the prepared variation lines, avoiding any line whose text
 * key appears in `ctx.recentTextKeys`. Falls back to the full pool only
 * if every candidate has been recently used.
 */
export const pickLine = (
  ctx: ManifestationActionContext,
  lines: Translatable[],
): Translatable => {
  const filtered = lines.filter((l) => {
    const key = getTextKey(l);
    return key === undefined || !ctx.recentTextKeys.has(key);
  });
  const pool = filtered.length > 0 ? filtered : lines;
  return pool[ctx.rng.nextInt(0, pool.length - 1)];
};

/**
 * Roll a success probability for an action using the realm-vs-opponent +
 * aspect-progress formula from manifestationAspects.
 */
export const rollSuccess = (
  ctx: ManifestationActionContext,
  aspect: 'creativity' | 'empathy' | 'agency',
  opponentRealmIndex?: number,
): boolean => {
  const aspectValue = ctx.manifestation[aspect];
  const p = computeSuccessProbability({
    aspectValue,
    manifestationRealmIndex: realmIndex(ctx.playerRealm),
    opponentRealmIndex,
  });
  return ctx.rng.next() < p;
};

/**
 * Roll for critical success on top of a normal success. Returns true with
 * probability `(aspect - 50) / 100`, clamped to zero below 50 and to 0.5
 * at 100. Callers should only invoke this after a successful `rollSuccess`
 * (and, where relevant, any extra prerequisites like a sublimable recipe).
 */
export const rollCritical = (
  ctx: ManifestationActionContext,
  aspect: 'creativity' | 'empathy' | 'agency',
): boolean => {
  const aspectValue = ctx.manifestation[aspect];
  if (aspectValue <= 50) return false;
  const p = (aspectValue - 50) / 100;
  return ctx.rng.next() < p;
};

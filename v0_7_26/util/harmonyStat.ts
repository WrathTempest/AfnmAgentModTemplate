import { Realm } from '../types/realm';
import type { HarmonyStatGenerator } from '../types/crafting';
import { getScaledStat } from './entityUtils';
import { getFlatHealth } from './battleLengthToTTK';

/** Single balance coefficient: how much a realm-scaled stat is worth per quality
 *  point, as a fraction of the realm budget unit. */
export const HARMONY_STAT_K = 0.04;

/** Realm-scaled magnitude: a fraction of the realm budget unit per quality. */
export const scaled = (realm: Realm | 'any', expected: number, quality: number): number =>
  realm === 'any'
    ? 0
    : Math.round(getScaledStat(realm, 'Late', expected) * HARMONY_STAT_K * quality);

/** Health/barrier harmonies use the shared health budget at the item's realm. */
export const scaledHealth = (realm: Realm | 'any', multiplier: number, quality: number): number =>
  realm === 'any'
    ? 0
    : Math.round(getFlatHealth(realm, 'Late', multiplier) * HARMONY_STAT_K * quality);

/** Flat magnitude: a fixed amount per quality (for percentage / rate stats). */
export const flat = (perQuality: number, quality: number): number =>
  Math.round(perQuality * quality);

/** Build a harmony stat generator which advances once per completed quality
 *  threshold. Its `threshold` metadata lets previews describe the same cadence
 *  that the callable applies to the finished item. */
export const thresholded = <T>(
  threshold: number,
  perThreshold: (thresholdsReached: number, realm: Realm | 'any') => T,
): HarmonyStatGenerator<T> =>
  Object.assign(
    (quality: number, realm: Realm | 'any') => perThreshold(Math.floor(quality / threshold), realm),
    { threshold },
  );

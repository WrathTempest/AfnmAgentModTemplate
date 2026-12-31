import { Realm } from '../types/realm';
import { getPillRealmPenalty } from './getPillRealmPenalty';

/**
 * Returns the effective toxicity of a pill before rounding, accounting for
 * toxicity resistance and realm-based scaling penalty.
 *
 * Use Math.ceil() in combat contexts and Math.floor() in crafting contexts.
 */
export const getEffectivePillToxicity = (
  pill: { toxicity: number; realm: Realm | 'any' },
  playerRealm: Realm,
  toxMultiplier: number,
): number => {
  const realmPenalty = pill.realm !== 'any' ? 1 + getPillRealmPenalty(playerRealm, pill.realm) : 1;
  return pill.toxicity * toxMultiplier * realmPenalty;
};

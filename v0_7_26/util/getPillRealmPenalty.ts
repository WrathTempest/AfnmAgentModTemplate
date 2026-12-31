import { Realm, realms } from '../types/realm';

/**
 * Returns the additional toxicity multiplier when a consumer of `consumerRealm`
 * takes a pill intended for `pillRealm`. Each realm above the consumer's realm
 * adds 20% extra toxicity. Returns 0 if the pill realm is at or below the
 * consumer's realm (no penalty).
 */
export const getPillRealmPenalty = (consumerRealm: Realm, pillRealm: Realm): number => {
  const realmDiff = realms.indexOf(pillRealm) - realms.indexOf(consumerRealm);
  return Math.max(0, realmDiff) * 0.3;
};

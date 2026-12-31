import { Realm, realms } from '../types/realm';

export const getPillRealmMultiplier = (realm: Realm): number => {
  const realmIndex = realms.indexOf(realm);
  return 1 + realmIndex * 0.15; // 15% per realm
};

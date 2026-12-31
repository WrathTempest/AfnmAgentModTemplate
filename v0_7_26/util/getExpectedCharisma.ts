import { Realm, realms } from '../types/realm';
import { getBreakthroughCharisma } from './getBreakthroughCharisma';
import { getClothingCharisma } from './getClothingCharisma';

export const getExpectedCharisma = (realm: Realm): number => {
  const realmIndex = realms.indexOf(realm);
  return Math.max(
    getBreakthroughCharisma(realm, realmIndex) + getClothingCharisma(realm, 1),
    100,
  );
};

import { Realm, realms } from '../types/realm';

export const getClothingCharisma = (realm: Realm, mult: number): number => {
  return Math.floor(realms.indexOf(realm) * 100 * 1.2 * mult);
};

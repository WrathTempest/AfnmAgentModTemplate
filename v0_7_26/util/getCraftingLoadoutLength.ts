import { Realm, realms } from '../types';

const craftingLoadoutCount = 10;

export const getCraftingLoadoutLength = (realm: Realm, craftskill: number): number => {
  return craftingLoadoutCount + realms.indexOf(realm) + Math.floor(craftskill / 200);
};

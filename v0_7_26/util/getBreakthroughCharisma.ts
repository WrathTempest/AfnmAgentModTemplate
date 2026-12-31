import { Realm } from '../types/realm';

export const getBreakthroughCharisma = (realm: Realm, mult: number): number => {
  return Math.floor(100 * mult);
};

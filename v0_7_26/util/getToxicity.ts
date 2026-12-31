import { Realm } from '../types/realm';
import { getMaxToxicity } from './getMaxToxicity';

export const getToxicity = (realm: Realm, multiplier: number): number => {
  return Math.floor(getMaxToxicity(realm) * multiplier);
};

import { Realm, RealmProgress } from '../types/realm';
import { getScaledStat } from './entityUtils';

export const getMountSpeed = (realm: Realm, realmProgress: RealmProgress, mult: number): number => {
  return Math.floor(getScaledStat(realm, realmProgress, 10) * mult);
};

import { Realm, RealmProgress, realmProgress, realms } from '../types/realm';

export const getMineDepth = (realm: Realm, progress: RealmProgress): number => {
  return realms.indexOf(realm) * realmProgress.length + realmProgress.indexOf(progress);
};

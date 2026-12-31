import { Realm, RealmProgress, realmScaling, realms } from '../types/realm';

const progressMult = (progress: RealmProgress, realm: Realm): number => {
  const realmIndex = realms.indexOf(realm);
  const nextRealm = realms[realmIndex + 1];
  if (!nextRealm) return 0;
  const diff = realmScaling[nextRealm] - realmScaling[realm];

  switch (progress) {
    case 'Early':
      return 0;
    case 'Middle':
      return diff * 0.3;
    case 'Late':
      return diff * 0.5;
  }
};

export const getPlayerRealmScaling = (realm: Realm, progress: RealmProgress): number => {
  return realmScaling[realm] + progressMult(progress, realm);
};

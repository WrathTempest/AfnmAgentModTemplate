import { Realm, RealmProgress, realmScaling } from '../types/realm';

const progressMult = (progress: RealmProgress): number => {
  switch (progress) {
    case 'Early':
      return 0;
    case 'Middle':
      return 0.2;
    case 'Late':
      return 0.4;
  }
};

export const getNumericReward = (base: number, realm: Realm, progress: RealmProgress): number => {
  return Math.floor(base * (realmScaling[realm] + progressMult(progress)));
};

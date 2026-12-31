import { Realm, RealmProgress, realmScaling, realms } from '../types/realm';

const getProgressScaling = (progress: RealmProgress): number => {
  switch (progress) {
    case 'Early':
      return 0;
    case 'Middle':
      return 0.25;
    case 'Late':
      return 0.5;
  }
};

export const getMineFlareCost = (realm: Realm, progress: RealmProgress): number => {
  const currentScaling = realmScaling[realm];
  const nextScaling = realmScaling[realms[realms.indexOf(realm) + 1]];
  const diff = nextScaling - currentScaling;

  const progressScaling = getProgressScaling(progress);

  const totalScaling = currentScaling + diff * progressScaling;

  return Math.floor(2 * totalScaling);
};

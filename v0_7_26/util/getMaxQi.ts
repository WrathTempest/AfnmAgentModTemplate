import { PlayerEntity } from '../types/entity';
import { Realm, RealmProgress, realmScaling, realms } from '../types/realm';
import { baseQiPerBreakthrough } from '../types/stat';

export const getRealmQi = (realm: Realm, realmProgress: RealmProgress): number => {
  const currentTier = baseQiPerBreakthrough * realmScaling[realm];
  const prevTier =
    baseQiPerBreakthrough * realmScaling[realms[Math.max(0, realms.indexOf(realm) - 1)]];

  const diff = currentTier - prevTier;
  let bonus = 0;
  switch (realmProgress) {
    case 'Early':
      bonus = diff * 0.3;
      break;
    case 'Middle':
      bonus = diff * 0.6;
      break;
    case 'Late':
      return Math.floor(currentTier);
  }

  return Math.floor(prevTier + bonus);
};

export const getBreakthroughQi = (realm: Realm, realmProgress: RealmProgress): number => {
  const realmQi = getRealmQi(realm, realmProgress);
  const realmInflation = 1 + realms.indexOf(realm) * 0.3;

  return Math.floor(realmQi * realmInflation);
};

export const getMaxQi = (realm: Realm, realmProgress: RealmProgress): number => {
  return Math.floor(getBreakthroughQi(realm, realmProgress) * (realms.indexOf(realm) + 3));
};

export const attemptAddQi = (qi: number, player: PlayerEntity): { added: number; lost: number } => {
  if (isNaN(qi)) {
    qi = 0;
  }

  player.qi += qi;

  let added = qi;
  let lost = 0;

  const maxQi = getMaxQi(player.realm, player.realmProgress);
  if (player.qi > maxQi) {
    lost = player.qi - maxQi;
    added -= lost;
    player.qi = maxQi;
  }

  return {
    added,
    lost,
  };
};

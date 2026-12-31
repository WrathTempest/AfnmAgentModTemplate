import { Realm, realms } from '../types/realm';
import { getBreakthroughCharisma } from './getBreakthroughCharisma';
import { getClothingCharisma } from './getClothingCharisma';

export const getCharismaDiscount = (charisma: number, realm: Realm | 'any'): number => {
  if (realm === 'any') {
    return 1;
  }

  const realmIndex = realms.indexOf(realm);
  const realmCharisma = Math.max(
    getBreakthroughCharisma(realm, realmIndex) + getClothingCharisma(realm, 1),
    100,
  );
  const step = realmCharisma * 0.2;
  const baselineCharisma = realmCharisma - step;

  const x = (charisma - baselineCharisma) / step;

  const y = Math.pow(0.9, x);

  return Math.max(0.1, y);
};

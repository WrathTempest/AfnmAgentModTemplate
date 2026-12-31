import { Realm, realmScaling, realms } from '../types/realm';

const produceMaxMap = (): Record<Realm, number> => {
  const output: Record<Realm, number> = {} as Record<Realm, number>;

  let current = 0;
  for (const realm of realms) {
    current += realm === 'mundane' ? 0 : Math.floor(30 * realmScaling[realm]);
    output[realm] = current;
  }

  return output;
};
export const maxRealmAffinity = produceMaxMap();

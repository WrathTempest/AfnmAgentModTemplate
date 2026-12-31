import { EnemyEntity } from '../types/entity';
import { Realm, RealmProgress } from '../types/realm';
import { getTechniqueSlots } from './getTechniqueSlots';

export const scaleEnemy = (
  base: EnemyEntity,
  realm: Realm,
  realmProgress: RealmProgress,
): EnemyEntity => {
  const monster = { ...base };
  monster.realm = realm;
  monster.realmProgress = realmProgress;

  monster.stances = monster.stances.map((e) => ({ ...e, techniques: [...e.techniques] }));

  const stanceLength = getTechniqueSlots(realm);
  for (const stance of monster.stances) {
    while (stance.techniques.length < stanceLength) {
      stance.techniques.push(stance.techniques[0]);
    }
  }

  return monster;
};

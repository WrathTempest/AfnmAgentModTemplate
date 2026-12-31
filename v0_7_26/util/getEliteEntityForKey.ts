import { CombatEntity, EnemyEntity } from '../types/entity';
import { MysticalKeyItem } from '../types/item';
import { RealmProgress } from '../types/realm';
import { regionMonsterMap } from '../data/mysticalRegion/monsters';
import { createEnemyCombatEntity } from './createEnemyCombatEntity';

export const getEliteEntityForKey = (
  item: MysticalKeyItem,
  gameFlags: Record<string, number>,
  keyDifficulty?: RealmProgress,
): CombatEntity | undefined => {
  const elite = regionMonsterMap[item.realm]?.elite?.[0];
  if (!elite) {
    return undefined;
  }
  const enemy = keyDifficulty ? { ...elite, realmProgress: keyDifficulty } : elite;
  return createEnemyCombatEntity(enemy, gameFlags);
};

export const getEncounterEntityForTooltip = (
  item: MysticalKeyItem,
  encounterPool: EnemyEntity[] | undefined,
  gameFlags: Record<string, number>,
): CombatEntity | undefined => {
  if (!encounterPool || encounterPool.length === 0) {
    return getEliteEntityForKey(item, gameFlags, item.difficulty);
  }
  const enemy = { ...encounterPool[0], realmProgress: item.difficulty };
  return createEnemyCombatEntity(enemy, gameFlags);
};

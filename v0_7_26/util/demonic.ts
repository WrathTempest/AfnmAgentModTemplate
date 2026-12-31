import { cloneDeep } from 'lodash';
import { EnemyEntity } from '../types';
import { tr } from './translation';

export const demonic = (baseMonster: EnemyEntity): EnemyEntity => {
  const newEnemy = cloneDeep(baseMonster);

  newEnemy.displayName = tr('Demonic {name}', { name: newEnemy.displayName ?? newEnemy.name });
  newEnemy.name = 'Demonic ' + newEnemy.name;

  newEnemy.statMultipliers = {
    hp: (newEnemy.statMultipliers?.hp ?? 1) + 0.75,
    power: (newEnemy.statMultipliers?.power ?? 1) + 0.75,
  };

  if (newEnemy.phases) {
    newEnemy.phases = newEnemy.phases.map(demonic);
  }

  return newEnemy;
};

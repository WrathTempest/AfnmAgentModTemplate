import { LocationEnemy, LocationEvent } from '../types/location';
import { t } from './translation';

export const createCombatEvent = (enemy: LocationEnemy): LocationEvent => {
  return {
    rarity: enemy.rarity,
    condition: enemy.condition,
    event: [
      ...enemy.intro,
      {
        kind: 'combat',
        enemies: [enemy.enemy],
        fromExploration: true,
        victory: [
          {
            kind: 'text',
            text: t('The {enemy_enemy_name} falls before you.', {
              enemy_enemy_name: enemy.enemy.displayName ?? enemy.enemy.name,
            }),
          },
        ],
        defeat: [
          {
            kind: 'text',
            text: t('The {enemy_enemy_name} proves too much for you, and you are forced to flee.', {
              enemy_enemy_name: enemy.enemy.displayName ?? enemy.enemy.name,
            }),
          },
        ],
      },
    ],
  };
};

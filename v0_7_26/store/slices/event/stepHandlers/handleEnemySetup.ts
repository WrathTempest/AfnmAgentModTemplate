import Prando from 'prando';
import { RootState } from '../../..';
import { CombatStep } from '../../../../types/event';
import { createEnemyCombatEntity } from '../../../../util/createEnemyCombatEntity';
import { buildEnemyFromBuilder } from '../../../../util/buildEnemyFromBuilder';

export const handleEnemySetup = (
  state: RootState,
  nextEvent: CombatStep,
  flags: Record<string, number>,
) => {
  const enemies = [
    ...nextEvent.enemies,
    ...(nextEvent.enemyBuilders?.map(buildEnemyFromBuilder) ?? []),
  ];
  if (nextEvent.numEnemies) {
    state.combat.enemies = [];
    const rng = new Prando();

    for (let i = 0; i < nextEvent.numEnemies; i++) {
      state.combat.enemies.push(enemies[rng.nextInt(0, enemies.length - 1)]);
    }
  } else {
    state.combat.enemies = enemies;
  }

  state.combat.enemyState = createEnemyCombatEntity(state.combat.enemies[0], flags);
};

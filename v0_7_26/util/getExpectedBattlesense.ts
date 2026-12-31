import { monsters } from '../data/monsters/monsters';
import { quests } from '../data/quests/quests';
import { locations, locationMap } from '../data/locations/locations';
import type { EnemyEntity } from '../types/entity';
import type { EventStep } from '../types/event';
import { realms, type Realm } from '../types/realm';
import { forEachEventStep } from './forEachEventStep';

/** First-kill Battle Sense available through Late stage of this realm. */
export const getExpectedBattlesense = (realm: Realm): number => {
  const realmIndex = realms.indexOf(realm);
  const names = new Set<string>();
  const addEnemy = (enemy: EnemyEntity) => {
    if (enemy.isBeastPuppet || realms.indexOf(enemy.realm) > realmIndex) return;
    // Combat records the final phase's name when a multi-phase enemy dies.
    const defeatedEnemy = enemy.phases?.at(-1) ?? enemy;
    if (realms.indexOf(defeatedEnemy.realm) <= realmIndex) names.add(defeatedEnemy.name);
  };
  const addEvent = (steps: EventStep[], locationRealm?: Realm) => {
    if (locationRealm && realms.indexOf(locationRealm) > realmIndex) return;
    forEachEventStep(steps, (step) => {
      if (step.kind !== 'combat' || step.isSpar) return;
      step.enemies.forEach(addEnemy);
      for (const builder of step.enemyBuilders ?? []) {
        (builder.finalPool ?? builder.options).forEach(addEnemy);
      }
    });
  };

  monsters.forEach(addEnemy);
  for (const quest of quests) {
    for (const step of quest.steps) {
      if (step.kind === 'event' || step.kind === 'explorationEvent') {
        addEvent(step.event.steps, locationMap[step.event.location]?.realm);
      }
    }
  }
  for (const location of locations) {
    if (location.realm && realms.indexOf(location.realm) > realmIndex) continue;
    location.enemies?.forEach(({ enemy, intro }) => {
      addEnemy(enemy);
      addEvent(intro, location.realm);
    });
    for (const event of [...(location.events ?? []), ...(location.explorationEvent ?? [])]) {
      addEvent(event.event, location.realm);
    }
    for (const event of location.mapEvents ?? []) {
      addEvent(event.event, event.realm);
    }
    if (location.gatheringEvent) addEvent(location.gatheringEvent.steps, location.realm);
  }
  return names.size;
};

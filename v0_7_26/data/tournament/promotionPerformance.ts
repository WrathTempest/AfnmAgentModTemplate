import type { EnemyEntity } from '../../types/entity';
import { realms, realmProgress } from '../../types/realm';

export function promotionCraftBonus(
  fighter: Pick<EnemyEntity, 'realm' | 'realmProgress' | 'craftingTraining'>,
  cardRealm: EnemyEntity['realm'],
): number {
  const realmLead = realms.indexOf(fighter.realm) - realms.indexOf(cardRealm);
  return (
    realmLead +
    realmProgress.indexOf(fighter.realmProgress) / realmProgress.length +
    (fighter.craftingTraining ?? 0)
  );
}

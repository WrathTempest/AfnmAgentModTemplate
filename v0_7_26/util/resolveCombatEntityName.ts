import { CombatEntity, PlayerEntity } from '../types/entity';
import { t } from './translation';

/** The player shows forename + surname; everyone else uses their display name. */
export const resolveCombatEntityName = (
  entity: CombatEntity,
  player: PlayerEntity | undefined,
): string => {
  if (player && entity.entityType === 'Player') {
    return `${player.forename} ${player.surname}`.trim();
  }
  if (entity.displayName) {
    return t(entity.displayName);
  }
  return entity.name ? t(entity.name) : '';
};

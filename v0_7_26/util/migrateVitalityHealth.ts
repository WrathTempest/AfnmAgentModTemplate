import type { RootState } from '../store';
import type { CombatEntity, PlayerEntity } from '../types/entity';
import {
  getEnemyDefensivePowerMultiplier,
  getVitalityMultiplier,
} from './battleLengthToTTK';
import { invalidateEntityHash } from './combatEntityHash';
import { startingBarrierPercentPerMeridian } from '../types/stat';

/** Preserve health fractions when loading saves made before the common health scale. */
export const migrateVitalityHealth = (state: Pick<RootState, 'player' | 'combat'>): boolean => {
  let changed = false;
  const seen = new Set<CombatEntity>();
  const migratePlayer = (player: PlayerEntity | undefined): void => {
    if (!player || player.vitalityHealthScaled || typeof player.hp !== 'number') return;
    player.hp = Math.floor(player.hp * getVitalityMultiplier(player.realm, player.realmProgress));
    player.vitalityHealthScaled = true;
    changed = true;
  };
  const migrateEntity = (entity: CombatEntity | undefined): void => {
    if (!entity || seen.has(entity)) return;
    seen.add(entity);
    const stats = entity.stats;
    if (!stats || typeof stats !== 'object' || !Array.isArray(entity.buffs)) return;
    // Older combat saves stored only Meridians. Preserve their opening barrier.
    if (
      entity.startingBarrierPercent === undefined &&
      'meridians' in entity &&
      typeof entity.meridians === 'number'
    ) {
      entity.startingBarrierPercent = entity.meridians * startingBarrierPercentPerMeridian;
      changed = true;
    }
    if (entity.defensivePowerMultiplier === undefined) {
      entity.defensivePowerMultiplier = getEnemyDefensivePowerMultiplier(entity);
      invalidateEntityHash(entity);
      changed = true;
    }
    if (
      entity.vitalityMultiplier === undefined &&
      'vitalityMultiplier' in stats &&
      typeof stats.vitalityMultiplier === 'number'
    ) {
      entity.vitalityMultiplier = stats.vitalityMultiplier;
      delete stats.vitalityMultiplier;
      invalidateEntityHash(entity);
      changed = true;
    }
    if (entity.vitalityMultiplier === undefined) {
      const multiplier = getVitalityMultiplier(entity.realm, entity.realmProgress);
      // Party creation retains the lifeform's opening barrier percentage.
      const playerPower =
        entity.entityType === 'Player' ||
        entity.entityType === 'Lifeform' ||
        ((entity.entityType === 'PlayerParty' || entity.entityType === 'EnemyParty') &&
          entity.startingBarrierPercent !== undefined &&
          !entity.isCharacter);
      const resistance =
        'cultivatorResistance' in stats && typeof stats.cultivatorResistance === 'number'
          ? stats.cultivatorResistance
          : 0;
      const healthMultiplier = playerPower
        ? multiplier
        : entity.isCharacter && resistance < 100
          ? 1 / (1 - resistance / 100)
          : 1;
      const barrierMultiplier = playerPower || entity.isCharacter ? multiplier : 1;
      stats.hp = Math.floor(stats.hp * healthMultiplier);
      stats.maxhp = Math.floor(stats.maxhp * healthMultiplier);
      stats.temphp = Math.floor((stats.temphp ?? 0) * healthMultiplier);
      stats.barrier = Math.floor(stats.barrier * barrierMultiplier);
      stats.maxbarrier = Math.floor(stats.maxbarrier * barrierMultiplier);
      entity.vitalityMultiplier = playerPower ? multiplier : 1;
      if (!playerPower) {
        stats.power *= multiplier;
        stats.artefactpower *= multiplier;
      }
      if ('cultivatorResistance' in stats) delete stats.cultivatorResistance;
      if ('defenseFactor' in entity) delete entity.defenseFactor;
      for (const buff of entity.buffs) {
        const scaling = buff.guardianIntercept?.maxHp;
        const guardianMultiplier =
          scaling?.stat === 'power' || scaling?.stat === 'artefactpower'
            ? multiplier
            : scaling?.stat === 'maxhp'
              ? healthMultiplier
              : 1;
        if (buff.guardianHp !== undefined) buff.guardianHp *= guardianMultiplier;
        if (buff.guardianMaxHp !== undefined) buff.guardianMaxHp *= guardianMultiplier;
      }
      invalidateEntityHash(entity);
      changed = true;
    }
    for (const member of entity.party ?? []) migrateEntity(member);
    for (const buff of entity.buffs) migrateEntity(buff.applicationEntity);
  };
  migratePlayer(state.player.player);
  migratePlayer(state.combat.player);
  migrateEntity(state.combat.playerState);
  migrateEntity(state.combat.enemyState);
  for (const enemy of state.combat.enemies ?? []) migrateEntity(enemy.preconfiguredCombatEntity);
  return changed;
};

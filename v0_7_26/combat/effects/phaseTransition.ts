import { CombatEntity } from '../../types';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { tr, trConcat, trTag } from '../../util/translation';
import { invalidateEntityHash } from '../../util/combatEntityHash';
import { CurrentCombatState } from '../../types/combat';
import { createLog } from '../utils';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { initialiseEnemyCombatEquipment } from '../../util/initialiseEnemyCombatEquipment';
import { executeBuff } from './executeBuffRef';
import { createPartyMemberEntity } from '../../util/createPartyMemberEntity';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';

/**
 * Attempts to transition an enemy to its next phase when HP reaches 0.
 * Returns true if a phase transition occurred, false otherwise.
 */
export const attemptPhaseTransition = (
  target: CombatEntity,
  combatState: CurrentCombatState,
  parentPath: string,
): boolean => {
  const path = `${parentPath}.phase`;
  // Only apply to enemies with multiple phases (default to 'Enemy' for legacy saves)
  if (
    (target.entityType ?? 'Enemy') !== 'Enemy' ||
    combatState.allPhases.length <= 1 ||
    !combatState.enemyState
  ) {
    return false;
  }

  const nextPhaseIndex = combatState.currentPhase + 1;

  if (nextPhaseIndex >= combatState.allPhases.length) {
    return false;
  }

  // Trigger immediate phase transition
  const nextPhase = combatState.allPhases[nextPhaseIndex];

  // Log phase transition
  createLog({
    combatState,
    entity: 'Enemy',
    path,
    message: tr('Phase Transition: {phase}', { phase: nextPhase.name }),
  });

  // Save current stance information (to continue until end of round)
  const oldEnemyState = combatState.enemyState;
  const currentStance = oldEnemyState.stance;
  const currentStanceRotationIndex = oldEnemyState.stanceRotationIndex;
  const currentUsedOverrides = oldEnemyState.usedOverrides;
  const currentUsedPills = oldEnemyState.usedPills;

  // Filter buffs: keep only those NOT applied by opponent (keep self-buffs, remove debuffs)
  // A buff is a debuff if it has an applicationEntity (meaning it was applied by another entity)
  const preservedBuffs = oldEnemyState.buffs.filter((buff) => !buff.applicationEntity) ?? [];

  // Create new combat entity for the next phase
  const newEnemyState = createEnemyCombatEntity(nextPhase, combatState.gameFlags);
  newEnemyState.usedOverrides = nextPhase.rotationOverrides.map(() => false);

  // Restore stance (continue current stance until end of round)
  if (currentStance) {
    newEnemyState.stance = currentStance;
  }
  if (currentStanceRotationIndex !== undefined) {
    newEnemyState.stanceRotationIndex = currentStanceRotationIndex;
  }
  if (currentUsedOverrides) {
    newEnemyState.usedOverrides = currentUsedOverrides;
  }
  if (currentUsedPills) {
    newEnemyState.usedPills = currentUsedPills;
  }

  // Add preserved buffs to new entity
  mutateCombatEntity(newEnemyState, (e) => {
    e.buffs = [...preservedBuffs, ...e.buffs];
  });

  // Log preserved buffs
  if (preservedBuffs.length > 0) {
    createLog({
      combatState,
      entity: 'Enemy',
      path,
      message: tr('Buffs Preserved: {buffs}', {
        buffs: trConcat(
          preservedBuffs.map((buff) => trTag('itm', buff.name)),
          ', ',
        ),
      }),
    });
  }

  combatState.phaseTransitioning = true;

  // Initialize combat equipment for new phase
  initialiseEnemyCombatEquipment(nextPhase, newEnemyState, combatState);

  // Handle party members during phase transition
  if (nextPhase.party) {
    newEnemyState.party = nextPhase.party.map((config, i) =>
      createPartyMemberEntity(config, i, combatState.gameFlags, 'enemy'),
    );

    // Initialize equipment for new party members
    for (const pm of newEnemyState.party) {
      initialiseEnemyCombatEquipment(nextPhase, pm, combatState);
    }
  }

  // Preserve living party members if configured
  if (nextPhase.preservePartyMembers && oldEnemyState.party) {
    const survivingMembers = oldEnemyState.party.filter((pm) => pm.stats.hp > 0);

    if (survivingMembers.length > 0) {
      newEnemyState.party = [...survivingMembers, ...(newEnemyState.party ?? [])];

      // Re-index party members
      newEnemyState.party.forEach((pm, i) => {
        pm.partyMemberIndex = i;
      });

      // Log preserved party members
      createLog({
        combatState,
        entity: 'Enemy',
        path,
        message: tr('Party Members Preserved: {count}', { count: survivingMembers.length }),
      });
    }
  }

  // Execute combat start buffs for new phase
  for (const buff of newEnemyState.buffs) {
    if (buff.onCombatStartEffects) {
      executeBuff(
        buff.onCombatStartEffects,
        buff,
        newEnemyState,
        combatState.playerState!,
        combatState,
        [],
        undefined,
        path,
      );
    }
  }

  for (const entity of [newEnemyState, ...(newEnemyState.party ?? [])]) {
    if (entity.combatStartMaxhp === undefined) {
      entity.combatStartMaxhp = getVariablesFromEntity(entity).get('maxhp');
      invalidateEntityHash(entity);
    }
  }

  // Update phase tracking
  combatState.currentPhase = nextPhaseIndex;
  combatState.enemyState = newEnemyState;

  // Update the first enemy in the enemies array to reflect the new phase
  combatState.enemies = [...combatState.enemies];
  combatState.enemies[0] = nextPhase;

  // Update target to reflect new phase stats
  target.stats = { ...newEnemyState.stats };

  return true;
};

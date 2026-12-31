import { combatInput } from './combatReplayInputs';
import { isAssessingCombat } from './assessmentObserver';
import { CombatEntity, CombatEffectTracking, EntityType } from '../types/entity';
import {
  CombatLogEffects,
  CombatLogMeta,
  CombatStateSnapshot,
  CurrentCombatState,
} from '../types/combat';
import type { Translatable } from '../types/translatable';

export const messageDuration = 1000;
let messageCounter = 0;

export const getNextMessageId = () => combatInput('ids', () => messageCounter++);

/**
 * Format crit indicator for damage numbers
 * @param critCount - Number of crits that occurred (0 = no crit, 1+ = crit/overcrit)
 * @returns String with exclamation marks ("!" per crit, empty string for no crit)
 */
export const formatCritIndicator = (critCount: number): string => {
  if (critCount === 0) return '';
  return '!'.repeat(critCount);
};

export const clearAnimations = (state: CurrentCombatState) => {
  // cloneCombatState has already given us state-private entity/buff/artefact/party
  // objects for this step, so we can mutate animations in place. animations arrays
  // are explicitly not frozen (see mutateCombatEntity); combatImage is reachable
  // through the (dev-frozen) buff and assigning combatImage.animations replaces a
  // property on combatImage (which is not frozen), not on the buff itself.
  const sides = [state.playerState, state.enemyState];
  for (const side of sides) {
    if (!side) continue;
    side.animations = [];
    side.vfxCues = undefined;
    for (const buff of side.buffs) {
      if (buff.combatImage) {
        buff.combatImage.animations = [];
      }
    }
    for (const artefact of side.artefacts) {
      artefact.animations = [];
    }
    if (side.party) {
      for (const partyMember of side.party) {
        partyMember.animations = [];
        partyMember.vfxCues = undefined;
      }
    }
  }
};

/**
 * Get or create the effect tracking object for a given effect name on an entity.
 * @param effectName - The name of the effect/technique/buff
 * @param entity - The combat entity to track the effect on
 * @param icon - Icon for the effect (used when creating new tracking)
 * @param background - Background color for the effect (used when creating new tracking)
 * @returns The tracking object for this effect
 */
export const getOrCreateEffectTracking = (
  effectName: string,
  entity: CombatEntity,
  icon: string,
  background: string,
): CombatEffectTracking => {
  // Initialize effectTracking if not present (handles legacy saves/entities)
  if (!entity.effectTracking) {
    entity.effectTracking = {};
  }

  if (!entity.effectTracking[effectName]) {
    entity.effectTracking[effectName] = {
      icon,
      background,
      damage: 0,
      damageToHealth: 0,
      healing: 0,
      barrier: 0,
      temphp: 0,
      damageTaken: 0,
      selfDamageToHealth: 0,
      intercepted: 0,
    };
  }

  return entity.effectTracking[effectName];
};

/**
 * Calculate the protection damage reduction percentage
 * @param protection - The protection stat value
 * @returns The damage reduction percentage (0 to 90%), with diminishing returns
 *
 * At 0 protection: 0% DR
 * At 100 protection: ~28% DR
 * At 250 protection: ~45% DR
 * At 500 protection: ~64% DR
 * At 750 protection: ~78% DR
 * At 999 protection: 90% DR (cap)
 *
 * Uses square root scaling for diminishing returns
 * Formula: DR = 2.847 * sqrt(protection), capped at 90%
 */
export const calculateProtectionDR = (protection: number): number => {
  if (protection <= 0) {
    return 0;
  }

  // Square root scaling with coefficient tuned to reach 90% at 999 protection
  // 90 / sqrt(999) ≈ 2.847
  return Math.min(90, 2.847 * Math.sqrt(protection));
};

/**
 * Calculate the barrier damage reduction percentage from barrier mitigation stat
 * @param barrierMitigation - The barrier mitigation stat (0 = baseline, 1 barrier = 1 damage)
 * @returns The DR percentage (-100 to 90), relative to baseline
 *
 * At -100 barrier mit: -100% (barrier does nothing)
 * At -50 barrier mit: -50% (1 barrier = 0.5 damage)
 * At 0 barrier mit: 0% (1 barrier = 1 damage)
 * At 500 barrier mit: 90% (cap)
 *
 * Above 0: square root falloff, reaches 90% at exactly 500
 */
const POSITIVE_BARRIER_COEFFICIENT = 90 / Math.sqrt(500);

export const calculateBarrierDR = (barrierMitigation: number): number => {
  if (barrierMitigation === 0) {
    return 0;
  }

  if (barrierMitigation < 0) {
    // Below 0: linear, clamped at -100 (barrier does nothing)
    return Math.max(-100, barrierMitigation);
  }

  // Above 0: square root falloff, capped at 90% (reached at 500)
  return Math.min(90, POSITIVE_BARRIER_COEFFICIENT * Math.sqrt(barrierMitigation));
};

/** Calculate total barrier damage reduction from mitigation and barrier resistance. */
export const calculateEffectiveBarrierDR = (
  barrierMitigation: number,
  barrierResistance: number,
): number => {
  const mitigationDR = calculateBarrierDR(barrierMitigation);
  const resistance = Math.max(0, Math.min(barrierResistance, 100));
  return Math.round((1 - (1 - mitigationDR / 100) * (1 - resistance / 100)) * 100);
};

/**
 * Calculate barrier efficiency multiplier from barrier mitigation
 * @param barrierMitigation - The barrier mitigation stat (0 = baseline)
 * @returns Efficiency multiplier (0 at -100, 0.5 at -50, 1 at 0, 10 at 500)
 */
export const calculateBarrierEfficiency = (barrierMitigation: number): number => {
  if (barrierMitigation < 0) {
    // Below 0: linear, -100 → 0 (barrier does nothing)
    return Math.max(0, 1 + barrierMitigation / 100);
  }

  // At or above 0: use DR formula
  const bonus = calculateBarrierDR(barrierMitigation) / 100;
  return 1 / (1 - bonus);
};

/**
 * Calculate barrier mitigation for incoming damage
 * Barrier always absorbs damage first, preventing HP loss until barrier is depleted
 * @param damage - The incoming damage amount
 * @param currentBarrier - The current barrier value
 * @param barrierMitigation - The barrier mitigation stat (0 = baseline, 1 barrier = 1 damage)
 * @returns Object with barrierAbsorption (damage absorbed) and barrierCost (barrier points consumed)
 *
 * At -50 barrier mit: 1 barrier absorbs 0.5 damage
 * At 0 barrier mit: 1 barrier absorbs 1 damage (baseline)
 * At 500 barrier mit: 1 barrier absorbs 10 damage (90% DR cap)
 */
export const calculateBarrierMitigation = (
  damage: number,
  currentBarrier: number,
  barrierMitigation: number,
  barrierReduction: number,
): { barrierAbsorption: number; barrierCost: number } => {
  const damageMultiplier = 1 - Math.max(0, Math.min(barrierReduction, 100)) / 100;
  const efficiency = calculateBarrierEfficiency(barrierMitigation);

  // If efficiency is 0 or near-zero, barrier can't absorb anything meaningful
  if (efficiency <= 0 || currentBarrier <= 0) {
    return { barrierAbsorption: 0, barrierCost: 0 };
  }

  if (damageMultiplier === 0) {
    return { barrierAbsorption: Math.floor(damage), barrierCost: 0 };
  }

  // Calculate maximum damage we can absorb with current barrier
  const maxAbsorption = (currentBarrier * efficiency) / damageMultiplier;

  // Always absorb as much damage as possible, up to incoming damage
  const barrierAbsorption = Math.floor(Math.min(damage, maxAbsorption));

  // Calculate barrier cost based on efficiency
  const barrierCost = Math.min(
    currentBarrier,
    Math.ceil((barrierAbsorption * damageMultiplier) / efficiency),
  );

  return { barrierAbsorption, barrierCost };
};

/**
 * Last snapshot handed out, kept so an unchanged one can be reused by reference.
 *
 * A heavy fight writes thousands of log entries per round and most change no health
 * at all (phase announcements, technique headers, buff bookkeeping), yet each was
 * allocating a fresh snapshot plus one object per combatant and per party member.
 * Snapshots are read-only, so handing back the same object when nothing has moved is
 * invisible to every consumer and removes the bulk of that allocation, and the GC
 * work behind it.
 */
const healthSnapshots = new WeakMap<CurrentCombatState, CombatStateSnapshot>();

function actorHealth(entity: CombatEntity | undefined, previous: CombatStateSnapshot['player']) {
  if (!entity) return undefined;
  const { hp, maxhp, barrier } = entity.stats;
  const stance = entity.stance?.name;
  if (
    previous &&
    previous.hp === hp &&
    previous.maxHp === maxhp &&
    previous.barrier === barrier &&
    previous.stance === stance
  )
    return previous;
  return { hp, maxHp: maxhp, barrier, stance };
}

function partyHealth(party: CombatEntity['party'], previous: CombatStateSnapshot['playerParty']) {
  if (!party?.length) return undefined;
  let changed: CombatStateSnapshot['playerParty'] =
    previous?.length === party.length ? undefined : [];
  for (let i = 0; i < party.length; i++) {
    const { stats, partyId } = party[i];
    const last = previous?.[i];
    const unchanged =
      last &&
      last.hp === stats.hp &&
      last.maxHp === stats.maxhp &&
      last.barrier === stats.barrier &&
      last.partyId === partyId;
    if (unchanged && !changed) continue;
    changed ??= previous?.slice(0, i) ?? [];
    changed.push(
      unchanged ? last : { hp: stats.hp, maxHp: stats.maxhp, barrier: stats.barrier, partyId },
    );
  }
  return changed ?? previous;
}

const buildStateSnapshot = (combatState: CurrentCombatState): CombatStateSnapshot => {
  const cached = healthSnapshots.get(combatState);
  const player = actorHealth(combatState.playerState, cached?.player);
  const enemy = actorHealth(combatState.enemyState, cached?.enemy);
  const playerParty = partyHealth(combatState.playerState?.party, cached?.playerParty);
  const enemyParty = partyHealth(combatState.enemyState?.party, cached?.enemyParty);
  if (
    cached &&
    player === cached.player &&
    enemy === cached.enemy &&
    playerParty === cached.playerParty &&
    enemyParty === cached.enemyParty
  )
    return cached;

  const snapshot: CombatStateSnapshot = {};
  if (player) snapshot.player = player;
  if (playerParty) snapshot.playerParty = playerParty;
  if (enemy) snapshot.enemy = enemy;
  if (enemyParty) snapshot.enemyParty = enemyParty;
  healthSnapshots.set(combatState, snapshot);
  return snapshot;
};

/**
 * Create a combat log entry and push it directly to combatState.combatLog.
 * Pass the CombatEntity directly — entityType and partyId are extracted internally.
 * For system-level events with no specific entity, pass an EntityType string instead.
 */
export const createLog = ({
  combatState,
  entity,
  path,
  message,
  effects,
  meta,
}: {
  combatState: CurrentCombatState;
  entity: CombatEntity | EntityType;
  path: string;
  message: Translatable;
  effects?: CombatLogEffects;
  meta?: CombatLogMeta;
}): void => {
  if (isAssessingCombat()) return;
  const entityType = typeof entity === 'string' ? entity : entity.entityType;
  const partyId = typeof entity === 'string' ? undefined : entity.partyId;
  combatState.combatLog.push({
    path,
    entity: entityType,
    partyId,
    message,
    effects,
    meta,
    state: buildStateSnapshot(combatState),
  });
};

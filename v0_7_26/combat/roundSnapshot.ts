import type {
  CurrentCombatState,
  CombatEntityRoundSnapshot,
  CombatBuffSnapshot,
  CombatRoundSnapshot,
} from '../types/combat';
import type { CombatEntity, CombatEffectTracking } from '../types/entity';
import { getActualStat } from '../util/getActualStat';

/**
 * Build a round snapshot for a single entity: a shallow copy of its cumulative
 * effect tracking, its current buff stacks (summed across instances by name),
 * and its current/max HP and barrier so the results dialog can graph them.
 *
 * The recorded max values are the buff-modified actual maxes (computed via
 * getActualStat) rather than the base stats.maxhp/maxbarrier/maxtoxicity, so
 * the graphs reflect changes from buffs like "Life Bestowal" rather than a flat
 * baseline.
 */
const snapshotEntity = (entity: CombatEntity): CombatEntityRoundSnapshot => {
  const effectTracking: Record<string, CombatEffectTracking> = {};
  for (const [key, value] of Object.entries(entity.effectTracking ?? {})) {
    effectTracking[key] = { ...value };
  }

  const buffStacks: Record<string, CombatBuffSnapshot> = {};
  for (const buff of entity.buffs) {
    const existing = buffStacks[buff.name];
    if (existing) {
      existing.stacks += buff.stacks;
    } else {
      buffStacks[buff.name] = {
        stacks: buff.stacks,
        icon: buff.icon,
        colour: buff.colour,
        displayName: buff.displayName,
      };
    }
  }

  const baseMaxes = {
    maxhp: entity.stats.maxhp,
    maxtoxicity: entity.stats.maxtoxicity,
    maxbarrier: entity.stats.maxbarrier,
  };

  return {
    effectTracking,
    buffStacks,
    hp: entity.stats.hp,
    maxhp: getActualStat('maxhp', entity, baseMaxes),
    barrier: entity.stats.barrier,
    maxbarrier: getActualStat('maxbarrier', entity, baseMaxes),
  };
};

/**
 * Capture a snapshot of combat data, player, player party, and the opposing
 * entity, at the end of a round. Appends to state.roundSnapshots so the
 * combat results dialog can graph cumulative damage/healing/etc. and buff
 * stacks round by round for either side.
 *
 * When called from endRound, state.roundNum has already been incremented past the
 * round that just ended, so the snapshot's round defaults to state.roundNum - 1.
 * Callers capturing the initial "round 0" baseline (before any round has executed)
 * pass an explicit round of 0.
 */
export const captureRoundSnapshot = (state: CurrentCombatState, round?: number): void => {
  if (!state.playerState) return;

  if (!state.roundSnapshots) {
    state.roundSnapshots = [];
  }

  const party: Record<string, CombatEntityRoundSnapshot> = {};
  state.playerState.party?.forEach((member, index) => {
    party[member.partyId ?? String(index)] = snapshotEntity(member);
  });

  const snapshot: CombatRoundSnapshot = {
    round: round ?? state.roundNum - 1,
    player: snapshotEntity(state.playerState),
    party,
  };

  // Snapshot the opposing entity when one is present so graphs in the combat
  // results dialog can show the enemy's HP bar, barriers, and debuff stacks.
  if (state.enemyState) {
    snapshot.enemy = snapshotEntity(state.enemyState);
  }

  state.roundSnapshots.push(snapshot);
};

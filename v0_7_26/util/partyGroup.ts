import { CombatEntity } from '../types/entity';
import { CurrentCombatState } from '../types/combat';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { CombatVariables } from './combatVariables';

/**
 * Resolves the root entity for a party group given any member of that group.
 * Returns undefined if source is unaffiliated.
 */
export const getPartyRoot = (
  source: CombatEntity,
  combatState: CurrentCombatState,
): CombatEntity | undefined => {
  if (!source.isPartyMember) return source.party ? source : undefined;
  if (combatState.playerState?.party?.some((pm) => pm === source)) return combatState.playerState;
  if (combatState.enemyState?.party?.some((pm) => pm === source)) return combatState.enemyState;
  return undefined;
};

/**
 * Returns the full party group on the side opposing `source`: the opposing root
 * plus all of its party members. Used by listenToOpponent triggers, which react
 * to anything that happens on the opponent side regardless of which member
 * caused it. Returns [] when the opposing side cannot be resolved.
 */
/**
 * The root entity of the side opposing `source`, without materialising either
 * side's array. {@link getOpposingGroup} has to build both sides just to test
 * membership, and the trigger pipeline asks this question thousands of times a
 * round only to discover that nobody is listening. Returns undefined when the
 * source belongs to neither side (minimal or preview states).
 */
export const getOpposingRoot = (
  source: CombatEntity,
  combatState: CurrentCombatState,
): CombatEntity | undefined => {
  const { playerState, enemyState } = combatState;
  if (source === playerState || playerState?.party?.includes(source)) return enemyState;
  if (source === enemyState || enemyState?.party?.includes(source)) return playerState;
  return undefined;
};

export const getOpposingGroup = (
  source: CombatEntity,
  combatState: CurrentCombatState,
): CombatEntity[] => {
  const { playerState, enemyState } = combatState;
  const sideOf = (root: CombatEntity | undefined): CombatEntity[] =>
    root ? [root, ...(root.party ?? [])] : [];
  const playerSide = sideOf(playerState);
  const enemySide = sideOf(enemyState);

  if (playerSide.includes(source)) return enemySide;
  if (enemySide.includes(source)) return playerSide;
  return [];
};

/**
 * Returns the other entities in the party group (root plus siblings) that
 * should be hit by `targeting: party` effects originating from `source`. The
 * source itself is never included.
 */
export const getPartyTargets = (
  source: CombatEntity,
  combatState: CurrentCombatState,
): CombatEntity[] => {
  const root = getPartyRoot(source, combatState);
  if (!root) return [];
  if (source === root) return root.party ?? [];
  return [root, ...(root.party ?? []).filter((pm) => pm !== source)];
};

/**
 * Computes min/max/average hp percentage (0..1) over the source party group
 * (root plus all members). Returns undefined when the source has no party group
 * or no member has a positive maxhp, so callers can skip adding party-hp keys.
 *
 * Exposed so hot callers that already own a mutable variables dict (e.g. the
 * backing object of a deferred record) can write the three keys directly and
 * skip the whole-dict spread that {@link addPartyHpVariables} does.
 */
export const computePartyHp = (
  source: CombatEntity,
  combatState: CurrentCombatState,
): { min: number; max: number; average: number } | undefined => {
  const root = getPartyRoot(source, combatState);
  if (!root) return undefined;
  const group: CombatEntity[] = [root, ...(root.party ?? [])];
  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  let count = 0;
  for (const entity of group) {
    const entityMax = getVariablesFromEntity(entity).get('maxhp') ?? 0;
    if (entityMax > 0) {
      const p = Math.max(0, Math.min(1, entity.stats.hp / entityMax));
      if (p < min) min = p;
      if (p > max) max = p;
      sum += p;
      count++;
    }
  }
  if (count === 0) return undefined;
  return { min, max, average: sum / count };
};

/**
 * Adds min_party_hp, max_party_hp, average_party_hp (hp percentages in 0..1)
 * computed over the source party group (root plus all members) to a copy of
 * `vars` and returns it. When the source has no party group, returns `vars`
 * unchanged (by reference) without allocating a copy. Callers can therefore
 * pass the frozen result of getVariablesFromEntity directly in the common
 * no-party case to skip an otherwise unused spread.
 *
 * Callers that intend to further layer values onto the returned scope must use
 * child() again; this function only guarantees the returned scope is safe to read.
 */
export const addPartyHpVariables = (
  vars: CombatVariables,
  source: CombatEntity,
  combatState: CurrentCombatState,
): CombatVariables => {
  const partyHp = computePartyHp(source, combatState);
  if (!partyHp) return vars;
  return vars.child({
    min_party_hp: partyHp.min,
    max_party_hp: partyHp.max,
    average_party_hp: partyHp.average,
  });
};

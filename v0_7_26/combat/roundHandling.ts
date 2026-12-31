import { clearAnimations } from './utils';
import { executeTechnique, executeArtefactTechnique } from './executeTechnique';
import { updateEnemyStance } from './enemyBehaviour';
import { getNextMessageId, messageDuration, createLog } from './utils';
import type { Translatable } from '../types/translatable';
import { tr } from '../util/translation';
import { compareBuffPriority } from '../util/compareBuffPriority';
import { beginDeferredEffectScope, endDeferredEffectScope } from './effects/deferredEffects';
import { executeBuff } from './effects/executeBuff';
import { CombatEntity, Stance, StanceRule } from '../types/entity';
import { evalExp } from '../util/evalExpNoFloor';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';
import { randomInt } from '../util/randomInt';
import { mutateCombatEntity } from '../util/mutateCombatEntity';
import { CurrentCombatState } from '../types/combat';
import { modHooksRegistry } from '../mod/modHooks';
import { getBuffIndexes } from '../util/buffIndexes';
import { captureRoundSnapshot } from './roundSnapshot';
import { selectResolvedStoredStance } from './playerStanceHandling';

/**
 * Gets the next stance rule for a party member based on their rotation rules
 * Similar to getNextStanceRule from enemyBehaviour but for party members
 */
const getNextPartyMemberStanceRule = (
  partyMember: CombatEntity,
  opponent: CombatEntity,
): StanceRule => {
  const variables = getVariablesFromEntity(partyMember, opponent);
  partyMember.usedOverrides = [...partyMember.usedOverrides];

  // Check rotation overrides if they exist (for enemy party members)
  if (partyMember.rotationOverrides) {
    for (let i = 0; i < partyMember.rotationOverrides.length; i++) {
      if (partyMember.usedOverrides[i]) {
        continue;
      }

      const override = partyMember.rotationOverrides[i];
      if (override.condition && !evalExp(override.condition, variables)) {
        continue;
      }

      if (!override.repeatable) {
        partyMember.usedOverrides[i] = true;
      }

      return override;
    }
  }

  // If no stance rotation defined, just keep current stance
  if (partyMember.stanceRotation.length === 0) {
    return {
      kind: 'single',
      stance: partyMember.stance.name,
    };
  }

  // Iterate through stance rotation rules. The loop is bounded to a single full
  // cycle: if every rule's condition evaluates false (and no alternative
  // matches), it would otherwise spin forever and hang the game. In that case
  // fall back to keeping the current stance.
  for (let attempt = 0; attempt < partyMember.stanceRotation.length; attempt++) {
    if (partyMember.stanceRotationIndex >= partyMember.stanceRotation.length) {
      partyMember.stanceRotationIndex = 0;
    }
    const index = partyMember.stanceRotationIndex;
    partyMember.stanceRotationIndex++;

    const rule = partyMember.stanceRotation[index];
    if (rule.condition && !evalExp(rule.condition, variables)) {
      continue;
    }

    if (rule.alternatives) {
      for (const alternative of rule.alternatives) {
        if (alternative.condition && !evalExp(alternative.condition, variables)) {
          continue;
        }

        return alternative;
      }
    }

    return rule;
  }

  // No rule's condition passed a full cycle: keep the current stance.
  return {
    kind: 'single',
    stance: partyMember.stance.name,
  };
};

/**
 * Updates a party member's stance based on their rotation rules
 * Party members have their own stances array stored in the entity
 */
export const updatePartyMemberStance = (
  partyMember: CombatEntity,
  opponent: CombatEntity,
  combatState: CurrentCombatState,
) => {
  // If no stances defined, nothing to rotate
  if (!partyMember.stances || partyMember.stances.length === 0) {
    return;
  }

  let stance: Stance | undefined;

  // Unify the party member stance selector with the player / manifested figment
  // selector when the entity has been built with player-style stored stances.
  // Without this branch the Evoked Life form would still walk the legacy
  // `stanceRotation` / `rotationOverrides` arrays and disagree with how the
  // Manifested Life form evaluates the same stored stances (issue #7241).
  if (partyMember.playerStyleStances && partyMember.enemyStanceData) {
    const variables = getVariablesFromEntity(partyMember, opponent);
    stance = selectResolvedStoredStance(
      partyMember.stances,
      partyMember.playerStyleStances,
      partyMember.playerStyleCycles ?? [],
      partyMember.enemyStanceData,
      variables,
    );
  } else {
    let stanceName: string | undefined;
    const rule = getNextPartyMemberStanceRule(partyMember, opponent);

    switch (rule.kind) {
      case 'single':
        stanceName = rule.stance;
        break;
      case 'random':
        stanceName = rule.stances[randomInt(0, rule.stances.length - 1)];
        break;
    }
    stance = partyMember.stances.find((entry) => entry.name === stanceName);
  }
  if (
    stance &&
    (partyMember.stance.name !== stance.name ||
      partyMember.stance.storedStanceIndex !== stance.storedStanceIndex)
  ) {
    partyMember.stance = stance;

    partyMember.messages.push({
      id: getNextMessageId(),
      text: tr('Stance change'),
      bindPoint: 'technique',
      color: 'white',
      lifetime: messageDuration * 3,
    });

    // Log party member stance change
    const memberName: Translatable = partyMember.isPartyMember
      ? tr('Party Member {index}', { index: (partyMember.partyMemberIndex ?? 0) + 1 })
      : tr('Party Member');
    createLog({
      combatState,
      entity: partyMember,
      path: 'combat.round',
      message: tr(`{memberName} Stance Changed`, { memberName }),
    });
  }
};

export const doPlayerTechnique = (state: CurrentCombatState) => {
  if (!state.roundState) {
    return;
  }

  state.roundState = { ...state.roundState! };
  state.roundState.player = {
    techniques: [...state.roundState.player.techniques],
    used: [...state.roundState.player.used],
    doneUltimate: state.roundState.player.doneUltimate,
  };

  clearAnimations(state);

  const technique = state.roundState.player.techniques.shift();

  if (technique) {
    executeTechnique(
      technique,
      state.playerState!,
      state.enemyState!,
      state.roundState.player,
      state,
      `combat.round.${state.roundNum}.player`,
    );
    state.roundState.player.used.push(technique);
  } else {
    state.playerState!.messages.push({
      id: getNextMessageId(),
      text: tr('Exhausted'),
      bindPoint: 'technique',
      color: '#cf7713',
      lifetime: messageDuration,
    });
    state.playerState!.animations.push('exhausted');
  }
};

export const doPlayerPartyTechnique = (state: CurrentCombatState, index: number) => {
  if (!state.roundState) {
    return;
  }

  state.roundState = { ...state.roundState! };
  state.roundState.playerParty = state.roundState.playerParty.map((e) => ({
    techniques: [...e.techniques],
    used: [...e.used],
    doneUltimate: e.doneUltimate,
  }));

  clearAnimations(state);

  if (!state.playerState?.party || !state.playerState.party[index]) {
    return;
  }

  // Clone party member before modification
  state.playerState.party = [...state.playerState.party];
  state.playerState.party[index] = { ...state.playerState.party[index] };

  const partyMember = state.playerState.party[index];
  const partyRoundState = state.roundState.playerParty[index];

  if (partyMember.stats.hp <= 0 || !partyRoundState) {
    return;
  }

  const technique = partyRoundState.techniques.shift();

  if (technique) {
    executeTechnique(
      technique,
      partyMember, // party member as source
      state.enemyState!,
      partyRoundState,
      state,
      `combat.round.${state.roundNum}.playerParty.${index}`,
    );
    partyRoundState.used.push(technique);
  }
};

export const doPlayerArtefactTechnique = (state: CurrentCombatState, index: number) => {
  if (!state.roundState) {
    return;
  }

  state.roundState = { ...state.roundState! };
  state.roundState.playerArtefacts = state.roundState.playerArtefacts.map((e) => ({
    techniques: [...e.techniques],
    used: [...e.used],
  }));

  clearAnimations(state);

  const artefact = state.roundState.playerArtefacts[index];
  const technique = artefact.techniques.shift();

  if (technique) {
    executeArtefactTechnique(
      technique,
      state.playerState!.artefacts[index],
      state.playerState!,
      state.enemyState!,
      state,
      `combat.round.${state.roundNum}.player`,
    );
    artefact.used.push(technique);
  }
};

export const doEnemyTechnique = (state: CurrentCombatState) => {
  if (!state.roundState) {
    return;
  }

  state.roundState = { ...state.roundState! };
  state.roundState.enemy = {
    techniques: [...state.roundState.enemy.techniques],
    used: [...state.roundState.enemy.used],
    doneUltimate: state.roundState.enemy.doneUltimate,
  };

  clearAnimations(state);

  if (!state.enemyState || state.enemyState.stats.hp <= 0) {
    state.roundState.enemy.techniques = [];
    return;
  }

  const technique = state.roundState.enemy.techniques.shift();

  if (technique) {
    executeTechnique(
      technique,
      state.enemyState!,
      state.playerState!,
      state.roundState.enemy,
      state,
      `combat.round.${state.roundNum}.enemy`,
    );
    state.roundState.enemy.used.push(technique);
  } else {
    state.enemyState!.messages.push({
      id: getNextMessageId(),
      text: tr('Exhausted'),
      bindPoint: 'technique',
      color: '#cf7713',
      lifetime: messageDuration,
    });
    state.enemyState!.animations.push('exhausted');
  }
};

export const doEnemyPartyTechnique = (state: CurrentCombatState, index: number) => {
  if (!state.roundState) {
    return;
  }

  state.roundState = { ...state.roundState! };
  state.roundState.enemyParty = state.roundState.enemyParty.map((e) => ({
    techniques: [...e.techniques],
    used: [...e.used],
    doneUltimate: e.doneUltimate,
  }));

  clearAnimations(state);

  if (!state.enemyState?.party || !state.enemyState.party[index]) {
    return;
  }

  // Clone party member before modification
  state.enemyState.party = [...state.enemyState.party];
  state.enemyState.party[index] = { ...state.enemyState.party[index] };

  const partyMember = state.enemyState.party[index];
  const partyRoundState = state.roundState.enemyParty[index];

  if (partyMember.stats.hp <= 0 || !partyRoundState) {
    return;
  }

  const technique = partyRoundState.techniques.shift();

  if (technique) {
    executeTechnique(
      technique,
      partyMember, // party member as source
      state.playerState!,
      partyRoundState,
      state,
      `combat.round.${state.roundNum}.enemyParty.${index}`,
    );
    partyRoundState.used.push(technique);
  }
};

export const doEnemyArtefactTechnique = (state: CurrentCombatState, index: number) => {
  if (!state.roundState) {
    return;
  }

  state.roundState = { ...state.roundState! };
  state.roundState.enemyArtefacts = state.roundState.enemyArtefacts.map((e) => ({
    techniques: [...e.techniques],
    used: [...e.used],
  }));

  clearAnimations(state);

  const artefact = state.roundState.enemyArtefacts[index];

  if (!state.enemyState || state.enemyState.stats.hp <= 0) {
    artefact.techniques = [];
    return;
  }

  const technique = artefact.techniques.shift();

  if (technique) {
    executeArtefactTechnique(
      technique,
      state.enemyState!.artefacts[index],
      state.enemyState!,
      state.playerState!,
      state,
      `combat.round.${state.roundNum}.enemy`,
    );
    artefact.used.push(technique);
  }
};

/**
 * Runs the round-trigger buffs (onRound for end of round, onRoundStart for start
 * of round) for a single source entity against its opponent. Used for the root
 * combatants and each living party member alike. `kind: 'onRoundLast'` reads
 * the `onRoundLast` bucket (self-negating-at-end buffs) and only applies to
 * the end-of-round path; it is rejected on `doStartOfRoundBuffs`.
 */
const runRoundBuffsForEntity = (
  source: CombatEntity,
  target: CombatEntity,
  state: CurrentCombatState,
  kind: 'onRound' | 'onRoundStart' | 'onRoundLast',
) => {
  const allBuffs = [...getBuffIndexes(source)[kind]];
  allBuffs.sort(compareBuffPriority);

  if (kind === 'onRoundStart') beginDeferredEffectScope(state, 'roundStart');
  try {
    for (const buff of allBuffs) {
      const effects =
        kind === 'onRound' || kind === 'onRoundLast'
          ? buff.onRoundEffects
          : buff.onRoundStartEffects;
      if (effects) {
        executeBuff(effects, buff, source, target, state, []);
      }
    }
  } finally {
    if (kind === 'onRoundStart') endDeferredEffectScope(state, executeBuff, 'roundStart');
  }
};

/**
 * Returns true when the entity or any of its living party members carry buffs of
 * the given round-trigger kind. Used to gate the buff steps and their delay.
 *
 * `onRoundLast` is the Phase-2 end-of-round bucket for self-negating-at-end
 * buffs (e.g. Second Wind, whose terminal `onRoundEffects` entry is an
 * unconditional `negate`). Callers gating the end-of-round buff step MUST
 * include it in the check. Otherwise a self-negating buff that is the only
 * round-end buff on the entity (Second Wind is the common case after
 * `endureDefeat` revives a monster with `endurePercent`) never gets a chance
 * to consume itself, since the end-of-round step is skipped entirely.
 */
export const hasRoundBuffs = (
  entity: CombatEntity | undefined,
  kind: 'onRound' | 'onRoundStart' | 'onRoundLast',
): boolean => {
  if (!entity) {
    return false;
  }
  if (getBuffIndexes(entity)[kind].length > 0) {
    return true;
  }
  for (const member of entity.party ?? []) {
    if (member.stats.hp > 0 && getBuffIndexes(member)[kind].length > 0) {
      return true;
    }
  }
  return false;
};

export const doEndOfRoundBuffs = (state: CurrentCombatState) => {
  clearAnimations(state);

  // Phase 1: every combatant's normal end-of-round effects, in the existing
  // player-first / enemy-second order with priority within each side.
  if (state.playerState!.stats.hp > 0) {
    runRoundBuffsForEntity(state.playerState!, state.enemyState!, state, 'onRound');
  }
  for (const member of state.playerState!.party ?? []) {
    if (member.stats.hp > 0) {
      runRoundBuffsForEntity(member, state.enemyState!, state, 'onRound');
    }
  }

  if (state.enemyState!.stats.hp > 0) {
    runRoundBuffsForEntity(state.enemyState!, state.playerState!, state, 'onRound');
  }
  for (const member of state.enemyState!.party ?? []) {
    if (member.stats.hp > 0) {
      runRoundBuffsForEntity(member, state.playerState!, state, 'onRound');
    }
  }

  // Phase 2: self-negating-at-end buffs (e.g. Isolated Space, whose final
  // onRoundEffects entry is an unconditional `negate`). Their protective
  // behavior must still be in force when the opponent's end-of-round damage
  // lands, so they execute across both combatants AFTER Phase 1. The
  // detection lives in `isSelfNegatingRoundBuff` (util/buffIndexes.ts) and
  // picks up any buff whose terminal action at end-of-round is to consume
  // itself.
  if (state.playerState!.stats.hp > 0) {
    runRoundBuffsForEntity(state.playerState!, state.enemyState!, state, 'onRoundLast');
  }
  for (const member of state.playerState!.party ?? []) {
    if (member.stats.hp > 0) {
      runRoundBuffsForEntity(member, state.enemyState!, state, 'onRoundLast');
    }
  }

  if (state.enemyState!.stats.hp > 0) {
    runRoundBuffsForEntity(state.enemyState!, state.playerState!, state, 'onRoundLast');
  }
  for (const member of state.enemyState!.party ?? []) {
    if (member.stats.hp > 0) {
      runRoundBuffsForEntity(member, state.playerState!, state, 'onRoundLast');
    }
  }
};

export const doStartOfRoundBuffs = (state: CurrentCombatState) => {
  clearAnimations(state);

  runRoundBuffsForEntity(state.playerState!, state.enemyState!, state, 'onRoundStart');
  for (const member of state.playerState!.party ?? []) {
    if (member.stats.hp > 0) {
      runRoundBuffsForEntity(member, state.enemyState!, state, 'onRoundStart');
    }
  }

  runRoundBuffsForEntity(state.enemyState!, state.playerState!, state, 'onRoundStart');
  for (const member of state.enemyState!.party ?? []) {
    if (member.stats.hp > 0) {
      runRoundBuffsForEntity(member, state.playerState!, state, 'onRoundStart');
    }
  }
};

/**
 * Removes party members that have died so they are fully dropped from the combat
 * state: their health-bar readout and sprite disappear, and their buffs, triggers,
 * targeting, and party-hp contributions stop evaluating for the rest of combat.
 *
 * Called from endRound once the round queue has drained and roundState has been
 * cleared, so the parallel round-state arrays (roundState.playerParty /
 * enemyParty, keyed by array position) are rebuilt fresh from the reduced party
 * next round. partyMemberIndex is intentionally left untouched. It is only used
 * for display and React/entity keys, so keeping it stable avoids remounting the
 * surviving members. Only party members are pruned; a dead root is defeat/victory
 * and is handled separately.
 */
const removeDeadPartyMembers = (state: CurrentCombatState) => {
  const prune = (root: CombatEntity | undefined) => {
    if (!root?.party || root.party.length === 0) return;
    if (root.party.every((pm) => pm.stats.hp > 0)) return;
    // Snapshot the members leaving combat this round so the results dialog can
    // still show them; reassign (never push) as fallenParty is shared by ref
    // across state clones.
    const dead = root.party.filter((pm) => pm.stats.hp <= 0);
    mutateCombatEntity(root, (entity) => {
      entity.fallenParty = [...(entity.fallenParty ?? []), ...dead];
      entity.party = (entity.party ?? []).filter((pm) => pm.stats.hp > 0);
    });
  };

  prune(state.playerState);
  prune(state.enemyState);
};

export const endRound = (state: CurrentCombatState) => {
  state.roundNum++;
  state.roundState = undefined;
  state.consumedPills = 0;

  // Drop any party members that died this round before the rest of the round
  // wrap-up runs, so stance updates, snapshots, and next round's queue never see
  // them again.
  removeDeadPartyMembers(state);

  // Mirror the new round number onto every live combat entity so the stance
  // rule evaluator can read it via `getVariablesFromEntity` (it surfaces the
  // value as the `round` variable). Mutating through `mutateCombatEntity`
  // invalidates the entity hash so the next call recomputes. Round 1 is the
  // first real round (roundNum increments to 1 after the very first `endRound`),
  // which matches the "Round N Started" log line.
  const newRound = state.roundNum;
  const setRound = (e: CombatEntity) => {
    mutateCombatEntity(e, (entity) => {
      entity.currentRound = newRound;
    });
  };
  if (state.playerState) setRound(state.playerState);
  for (const member of state.playerState?.party ?? []) {
    setRound(member);
  }
  if (state.enemyState) setRound(state.enemyState);
  for (const member of state.enemyState?.party ?? []) {
    setRound(member);
  }

  clearAnimations(state);

  if (isNaN(state.playerState!.stats.hp) || isNaN(state.playerState!.stats.barrier)) {
    mutateCombatEntity(state.playerState!, (e) => {
      if (isNaN(e.stats.hp)) e.stats.hp = 1;
      if (isNaN(e.stats.barrier)) e.stats.barrier = 1;
    });
  }

  const enemyHp = state.enemyState?.stats.hp ?? 0;
  if (enemyHp > 0 || isNaN(enemyHp)) {
    if (isNaN(state.enemyState!.stats.hp) || isNaN(state.enemyState!.stats.barrier)) {
      mutateCombatEntity(state.enemyState!, (e) => {
        if (isNaN(e.stats.hp)) e.stats.hp = 1;
        if (isNaN(e.stats.barrier)) e.stats.barrier = 1;
      });
    }
  }

  if (state.enemies.length > 0) {
    updateEnemyStance(state.enemies[0], state.enemyState!, state.playerState!, state);
  }

  // Update party member stances using their defined stance rules
  if (state.enemyState?.party) {
    for (const partyMember of state.enemyState.party) {
      if (partyMember.stats.hp > 0) {
        updatePartyMemberStance(partyMember, state.playerState!, state);
      }
    }
  }

  if (state.playerState?.party) {
    for (const partyMember of state.playerState.party) {
      if (partyMember.stats.hp > 0) {
        updatePartyMemberStance(partyMember, state.enemyState!, state);
      }
    }
  }

  if (modHooksRegistry.getHooks().onCombatRoundEnd.length > 0) {
    for (const interceptor of modHooksRegistry.getHooks().onCombatRoundEnd) {
      try {
        const result = interceptor(state);
        if (result) {
          state = result;
        }
      } catch (e) {
        console.error('[Mod API] onCombatRoundEnd hook error:', e);
      }
    }
  }

  // Snapshot cumulative effect tracking and buff stacks for the round-by-round results graphs.
  captureRoundSnapshot(state);
};

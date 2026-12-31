import {
  StoredStance,
  KnownTechnique,
  CombatEntity,
  Stance,
  OpenerStoredRule,
  PlayerEntity,
  RotationStoredRule,
  ConditionalRotationStoredRule,
  ConditionalCycle,
  StoredRule,
} from '../types';
import { applyTechniqueAttunements, techniqueFromKnown } from '../util/techniqueFromKnown';
import { resolveStanceSlots } from '../util/resolveStanceSlots';
import { CurrentCombatState, PlayerStanceData } from '../types/combat';
import { createLog, getNextMessageId, messageDuration } from './utils';
import { cloneCombatState } from './cloneCombatState';
import { evalExp } from '../util/evalExpNoFloor';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';
import { VariableScope } from '../util/variableScope';
import { conditionFromStoredRule, getRulePreviewText } from '../util/storedRuleUtils';
import type { Translatable } from '../types/translatable';
import { tr, trConcat, trTag } from '../util/translation';

/**
 * Pure stance selection algorithm shared between player and roster enemies.
 * Mutates `data` to advance indices and mark used openers.
 */
export const selectNextStoredStance = (
  stances: StoredStance[],
  cycles: ConditionalCycle[],
  data: PlayerStanceData,
  variables: VariableScope,
): StoredStance | undefined => {
  // 1. Openers - fire in position order, single-use
  const openerStances = stances
    .filter(
      (e) =>
        e.stanceRule?.kind === 'opener' &&
        !data.usedPlayerStanceOpeners[(e.stanceRule as OpenerStoredRule).position],
    )
    .sort(
      (a, b) =>
        ((a.stanceRule as OpenerStoredRule).position ?? 0) -
        ((b.stanceRule as OpenerStoredRule).position ?? 0),
    );

  if (openerStances.length > 0) {
    const stance = openerStances[0];
    data.usedPlayerStanceOpeners[(stance.stanceRule as OpenerStoredRule).position] = true;
    return stance;
  }

  // 2. Single-use conditionals
  for (const [index, stance] of stances.entries()) {
    const rule = stance.stanceRule;
    if (rule?.kind !== 'conditional' || !evalExp(conditionFromStoredRule(rule), variables)) {
      continue;
    }
    if (rule.maxCount !== undefined && rule.maxCount > 0) {
      const used = data.usedConditionalStanceCounts?.[index] ?? 0;
      if (used >= rule.maxCount) {
        continue;
      }
    }
    return stance;
  }

  // 3. Conditional cycles — first matching cycle wins
  let activeCycleKey = 'default';
  let cycleStances: StoredStance[] = [];

  for (const cycle of cycles) {
    if (cycle.maxCount !== undefined && cycle.maxCount > 0) {
      const used = data.usedConditionalCycleCounts?.[cycle.id] ?? 0;
      if (used >= cycle.maxCount) {
        continue;
      }
    }
    const cs = stances
      .filter(
        (e) =>
          e.stanceRule?.kind === 'conditionalRotation' &&
          (e.stanceRule as ConditionalRotationStoredRule).cycleId === cycle.id,
      )
      .sort(
        (a, b) =>
          (a.stanceRule as ConditionalRotationStoredRule).position -
          (b.stanceRule as ConditionalRotationStoredRule).position,
      );
    if (cs.length === 0) continue;

    const conditionMet = evalExp(conditionFromStoredRule(cycle), variables);

    if (conditionMet) {
      activeCycleKey = cycle.id;
      cycleStances = cs;
      if (!data.usedConditionalCycleCounts) {
        data.usedConditionalCycleCounts = {};
      }
      data.usedConditionalCycleCounts[cycle.id] =
        (data.usedConditionalCycleCounts[cycle.id] ?? 0) + 1;
      break;
    }
  }

  // 4. Default rotation
  if (activeCycleKey === 'default') {
    cycleStances = stances
      .filter((e) => e.stanceRule?.kind === 'rotation')
      .sort(
        (a, b) =>
          ((a.stanceRule as RotationStoredRule).position ?? 0) -
          ((b.stanceRule as RotationStoredRule).position ?? 0),
      );
  }

  if (cycleStances.length === 0) return undefined;

  if (data.lastCycleKey !== activeCycleKey) {
    data.playerStanceIndex = 0;
    data.lastCycleKey = activeCycleKey;
  }

  const index = data.playerStanceIndex;
  data.playerStanceIndex++;
  if (data.playerStanceIndex >= cycleStances.length) {
    data.playerStanceIndex = 0;
  }

  return cycleStances[index];
};

/** Resolve the selected entry even when several stances have the same display name. */
export const selectResolvedStoredStance = (
  resolved: Stance[],
  stored: StoredStance[],
  cycles: ConditionalCycle[],
  data: PlayerStanceData,
  variables: VariableScope,
): Stance | undefined => {
  const selected = selectNextStoredStance(stored, cycles, data, variables);
  if (!selected) return undefined;
  const index = stored.indexOf(selected);
  const stance =
    resolved[index]?.name === selected.name
      ? resolved[index]
      : resolved.find((entry) => entry.name === selected.name);
  return stance && { ...stance, storedStanceIndex: index };
};

/** Records a conditional stance when combat is about to execute it. */
export const recordConditionalStanceUse = (
  stances: StoredStance[],
  active: Stance,
  data: Pick<PlayerStanceData, 'usedConditionalStanceCounts'>,
) => {
  const index =
    active.storedStanceIndex ?? stances.findIndex((entry) => entry.name === active.name);
  if (stances[index]?.stanceRule?.kind !== 'conditional') return;

  if (!data.usedConditionalStanceCounts) {
    data.usedConditionalStanceCounts = {};
  }
  data.usedConditionalStanceCounts[index] = (data.usedConditionalStanceCounts[index] ?? 0) + 1;
};

const setPlayerStanceInternal = (
  state: CurrentCombatState,
  payload: { stance: StoredStance; knownTechniques: KnownTechnique[]; storedStanceIndex?: number },
  fromRule: StoredRule | undefined,
): CurrentCombatState => {
  if (!state.playerState) {
    return state;
  }

  state.playerState.stance = {
    ...payload.stance,
    storedStanceIndex: payload.storedStanceIndex,
    techniques: resolveStanceSlots(
      payload.stance.techniques,
      payload.knownTechniques,
      state.player!.realm,
    )
      .map((e) => (state.noEnhancement ? { ...e, enhancement: 0 } : e))
      .map((known) =>
        applyTechniqueAttunements(techniqueFromKnown(known), state.playerState?.attunements),
      ),
  };

  state.playerState.messages.push({
    id: getNextMessageId(),
    text: `<itm>${payload.stance.name}</itm>`,
    bindPoint: 'technique',
    color: 'rgba(255, 241, 181, 1)',
    lifetime: messageDuration * 3,
  });

  // Log stance change
  const fromClause: Translatable = fromRule
    ? trConcat([' ', tr('from rule'), ' ', getRulePreviewText(fromRule)])
    : '';
  createLog({
    combatState: state,
    entity: 'Player',
    path: 'combat.stance',
    message: tr(`Player Stance Changed{fromClause}: {stance}`, {
      fromClause,
      stance: trTag('itm', payload.stance.name),
    }),
  });

  return state;
};

export const setPlayerStance = (
  state: CurrentCombatState,
  payload: { stance: StoredStance; knownTechniques: KnownTechnique[]; storedStanceIndex?: number },
): CurrentCombatState => {
  state = cloneCombatState(state);
  return setPlayerStanceInternal(state, payload, undefined);
};

const getNextPlayerStanceRule = (
  player: PlayerEntity,
  playerState: CombatEntity,
  playerStanceData: PlayerStanceData,
  enemy: CombatEntity,
): StoredStance | undefined => {
  return selectNextStoredStance(
    player.stances,
    player.currentStyle?.conditionalCycles ?? [],
    playerStanceData,
    getVariablesFromEntity(playerState, enemy),
  );
};

export const updatePlayerStanceFromRule = (
  player: PlayerEntity,
  playerState: CombatEntity,
  combatState: CurrentCombatState,
) => {
  const stance = getNextPlayerStanceRule(
    player,
    playerState,
    combatState.playerStanceData!,
    combatState.enemyState!,
  );
  if (stance) {
    setPlayerStanceInternal(
      combatState,
      {
        stance,
        knownTechniques: player.knownTechniques,
        storedStanceIndex: player.stances.indexOf(stance),
      },
      stance.stanceRule,
    );
  }
};

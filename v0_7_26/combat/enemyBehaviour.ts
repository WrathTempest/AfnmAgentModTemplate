import { EnemyEntity, CombatEntity, Stance, StanceRule } from '../types/entity';
import { CombatItem, CombatPillItem, ConcoctionItem } from '../types/item';
import { rarityToColour } from '../types/rarity';
import { evalExp } from '../util/evalExpNoFloor';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';
import { VariableScope } from '../util/variableScope';
import { getNextMessageId, messageDuration, createLog } from './utils';
import { CurrentCombatState } from '../types/combat';
import { randomInt } from '../util/randomInt';
import { executeTechniqueEffect } from './effects/executeTechniqueEffect';
import { selectResolvedStoredStance } from './playerStanceHandling';
import { tr, trTag } from '../util/translation';
import { mutateCombatEntity } from '../util/mutateCombatEntity';
import { getEffectivePillToxicity } from '../util/getEffectivePillToxicity';
import { readVar } from '../util/variableScope';
import { getToxicityMultiplier } from '../util/getResistance';

/**
 * Combat-pill toxicity cost against the consumer, matching the player's
 * `doConsumePill` math (src/combat/combatActions.ts:1006-1010). Returns 0 for
 * concoctions / combat items, which do not carry a toxicity field. Used to
 * gate enemy pill consumption against `maxtoxicity`.
 */
const computePillToxicityCost = (
  pill: CombatPillItem | ConcoctionItem | CombatItem,
  source: CombatEntity,
  variables: VariableScope,
): number => {
  if (pill.kind !== 'pill' || pill.pillKind !== 'combat') {
    return 0;
  }
  if (pill.toxicity <= 0) {
    return 0;
  }
  const toxMultiplier = getToxicityMultiplier(readVar(variables, 'resistance') ?? 0);
  return Math.max(1, Math.ceil(getEffectivePillToxicity(pill, source.realm, toxMultiplier)));
};

const getNextStanceRule = (
  enemy: EnemyEntity,
  enemyState: CombatEntity,
  playerState: CombatEntity,
): StanceRule => {
  const variables = getVariablesFromEntity(enemyState, playerState);
  enemyState.usedOverrides = [...enemyState.usedOverrides];

  for (let i = 0; i < enemy.rotationOverrides.length; i++) {
    if (enemyState.usedOverrides[i]) {
      continue;
    }

    const override = enemy.rotationOverrides[i];
    if (override.condition && !evalExp(override.condition, variables)) {
      continue;
    }

    if (!override.repeatable) {
      enemyState.usedOverrides[i] = true;
    }

    return override;
  }

  if (enemy.stanceRotation.length === 0) {
    return {
      kind: 'single',
      stance: enemy.stances?.[0]?.name,
    };
  }

  // Bounded to a single full cycle: if every rule's condition evaluates false
  // (and no alternative matches), an unbounded loop would spin forever and hang
  // the game. Fall back to the first stance in that case.
  for (let attempt = 0; attempt < enemy.stanceRotation.length; attempt++) {
    if (enemyState.stanceRotationIndex >= enemy.stanceRotation.length) {
      enemyState.stanceRotationIndex = 0;
    }
    const index = enemyState.stanceRotationIndex;
    enemyState.stanceRotationIndex++;

    const rule = enemy.stanceRotation[index];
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

  // No rule's condition passed a full cycle: fall back to the first stance.
  return {
    kind: 'single',
    stance: enemy.stances?.[0]?.name,
  };
};

export const updateEnemyStance = (
  enemy: EnemyEntity,
  enemyState: CombatEntity,
  playerState: CombatEntity,
  combatState: CurrentCombatState,
) => {
  let stance: Stance | undefined;

  if (enemy.playerStyleStances && enemyState.enemyStanceData) {
    const variables = getVariablesFromEntity(enemyState, playerState);
    stance = selectResolvedStoredStance(
      enemy.stances,
      enemy.playerStyleStances,
      enemy.playerStyleCycles ?? [],
      enemyState.enemyStanceData,
      variables,
    );
  } else {
    let stanceName: string | undefined;
    const rule = getNextStanceRule(enemy, enemyState, playerState);
    switch (rule.kind) {
      case 'single':
        stanceName = rule.stance;
        break;
      case 'random':
        stanceName = rule.stances[randomInt(0, rule.stances.length - 1)];
        break;
    }
    stance = enemy.stances.find((entry) => entry.name === stanceName);
  }
  if (
    stance &&
    (enemyState.stance.name !== stance.name ||
      enemyState.stance.storedStanceIndex !== stance.storedStanceIndex)
  ) {
    enemyState.stance = stance;

    enemyState.messages.push({
      id: getNextMessageId(),
      text: tr('Stance change'),
      bindPoint: 'technique',
      color: 'white',
      lifetime: messageDuration * 3,
    });

    createLog({
      combatState,
      entity: 'Enemy',
      path: 'combat.enemy',
      message: tr(`Enemy Stance Changed`),
    });
  }
};

const getConsumePill = (
  enemy: EnemyEntity,
  enemyState: CombatEntity,
  variables: VariableScope,
): CombatPillItem | ConcoctionItem | CombatItem | undefined => {
  if (!enemy.pills) {
    return undefined;
  }

  // Cap enemy pill consumption at maxtoxicity (issue #8433). Without this gate,
  // a high-toxicity pill could be consumed every round even when the enemy is
  // already at the cap, producing "spam the same move" behaviour.
  const currentToxicity = readVar(variables, 'toxicity') ?? 0;
  const maxToxicity = readVar(variables, 'maxtoxicity') ?? 0;

  for (let i = 0; i < enemy.pills.length; i++) {
    if (enemyState.usedPills[i]) {
      continue;
    }

    const pill = enemy.pills[i];
    if (pill.condition && !evalExp(pill.condition, variables)) {
      continue;
    }

    // Skip this pill if its cost would push the enemy past maxtoxicity. The
    // pill stays unmarked: if toxicity is later cleansed the enemy can still
    // pick it up next round.
    const cost = computePillToxicityCost(pill.pill, enemyState, variables);
    if (cost > 0 && currentToxicity + cost > maxToxicity) {
      continue;
    }

    enemyState.usedPills[i] = true;
    return pill.pill;
  }

  return undefined;
};

export const doEnemyConsumePill = (
  enemy: EnemyEntity,
  source: CombatEntity,
  target: CombatEntity,
  combatState: CurrentCombatState,
) => {
  const variables = getVariablesFromEntity(source, target);

  const pill = getConsumePill(enemy, combatState.enemyState!, variables);
  if (!pill) {
    return;
  }

  // Apply the pill's toxicity cost to the enemy so the cap actually bites on
  // subsequent rounds (issue #8433). Player pill consumption does this in
  // `doConsumePill`; the enemy path was missing it, so enemy toxicity stayed
  // pinned at 0 and the cap gate above could never trigger.
  const toxAmount = computePillToxicityCost(pill, source, variables);
  if (toxAmount > 0) {
    mutateCombatEntity(source, (e) => {
      e.stats.toxicity += toxAmount;
    });
  }

  // Log enemy pill consumption
  createLog({
    combatState,
    entity: 'Enemy',
    path: 'combat.enemy',
    message: tr(`Enemy consumed pill: {pill}`, { pill: trTag('itm', pill.name) }),
  });

  for (const effect of pill.effects) {
    executeTechniqueEffect(
      effect,
      0,
      variables,
      source,
      target,
      source.animations,
      combatState,
      [],
      undefined,
      [],
      pill.name,
      pill.icon,
      rarityToColour[pill.rarity],
    );
  }

  source.messages.push({
    id: getNextMessageId(),
    text: pill.name,
    bindPoint: 'technique',
    color: 'white',
    lifetime: messageDuration,
  });
};

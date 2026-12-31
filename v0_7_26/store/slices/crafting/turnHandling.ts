import {
  CraftingEntity,
  CraftingRecipeStats,
  CraftingState,
  CraftingTechnique,
  CraftingActionResolution,
  ProgressState,
} from '../../../types';
import {
  CraftingCondition,
  craftingConditionToName,
  craftingConditionToColour,
} from '../../../types/crafting';
import { t } from '../../../util/translation';
import { doExecuteBuff } from './craftingActions';
import { createBuff } from './craftingEffects';
import { isMaxStabilitySealed, changeMaxStability } from './changeMaxStability';
import { harmonyConfigs } from '../../../harmony';
import {
  getMaxPerfection,
  getMaxCompletion,
  getBonusAndChance,
  getCraftingVariables,
  getMaxStepsBoost,
} from '../../../util/craftingUtils';
import { turbidQiBuff } from '../../../data/crafting/turbidQiBuff';
import { craftingActionsCounter } from '../../../data/crafting/craftingActionsCounter';
import completionBonusIcon from '../../../assets/item/recipe/recipeRefine.png';
import { captureStepSnapshot } from './turnSnapshot';
import { registerCraftingTriggerFunc } from './craftingTriggers';
import { craftingTriggersImpl } from './craftingTriggersImpl';

// Registered here rather than in the slice because the two entry points into a
// craft (the slice's reducers and the action-preview simulation) both go
// through this module, so listeners are wired either way.
registerCraftingTriggerFunc(craftingTriggersImpl);

const TURBID_QI_START_STEP = 100;
const TURBID_QI_INTERVAL = 3;

/**
 * Stable non-localized identifier for the Completion Bonus buff.
 * Use this constant instead of hardcoding the string so that mod code is
 * resilient to future renaming.
 */
export const COMPLETION_BONUS_BUFF_NAME = 'Completion Bonus';

/**
 * How far harmony may lean a discordant roll away from an even split. At 0.25 a
 * craft sitting at either harmony cap still rolls the opposite side a quarter of
 * the time, so a discordant flame keeps throwing both extremes no matter how
 * hard the player pushes one way.
 */
const DISCORDANT_HARMONY_LEAN = 0.25;

/**
 * Share of a discordant craft's conditions that come up Brilliant or Corrupted,
 * split evenly between the two. Held as a share of every condition rather than
 * of the non-Balanced ones so the rate a player sees is the number stated on the
 * flame, and kept out of the harmony lean entirely: an extreme that inherited
 * the lean on top of its own roll would climb twice as fast as the plain
 * condition beside it.
 */
const DISCORDANT_EXTREME = 0.18;

/**
 * The strongest `discordantConditions` chance among the buffs the entity holds,
 * or 0 when none of them rewrite the condition roll.
 */
const getDiscordantChance = (entity: CraftingEntity | undefined): number => {
  if (!entity) {
    return 0;
  }

  let chance = 0;
  for (const buff of entity.buffs) {
    if (buff.discordantConditions && buff.discordantConditions > chance) {
      chance = buff.discordantConditions;
    }
  }
  return chance;
};

export const getNextCondition = (
  progress: ProgressState,
  entity?: CraftingEntity,
): CraftingCondition => {
  const negativeDelta = progress.harmony < 0 ? Math.abs(progress.harmony) / 100 : 0;
  const positiveDelta = progress.harmony > 0 ? Math.abs(progress.harmony) / 100 : 0;

  const lastCondition = progress.nextConditions[progress.nextConditions.length - 1];

  const discordantChance = getDiscordantChance(entity);
  if (discordantChance > 0) {
    // Rolled fresh every slot rather than drifting off the previous one, so the
    // share of non-Balanced conditions over a craft is exactly this chance. The
    // normal path below can never reach it: there, a non-Balanced condition can
    // only be followed by its own escalation or by Balanced, which caps the
    // non-Balanced share at two thirds even with every roll succeeding.
    if (Math.random() >= discordantChance) {
      return 'neutral';
    }

    // Rescaled against the discordant share, since this roll only happens once
    // the Balanced roll above has already been passed.
    if (Math.random() < DISCORDANT_EXTREME / discordantChance) {
      return Math.random() < 0.5 ? 'veryPositive' : 'veryNegative';
    }

    const positiveChance = 0.5 + (progress.harmony / 100) * DISCORDANT_HARMONY_LEAN;
    return Math.random() < positiveChance ? 'positive' : 'negative';
  }

  if (lastCondition === 'veryPositive' || lastCondition === 'veryNegative') {
    return 'neutral';
  } else if (lastCondition === 'positive') {
    const upgradeChance = 0.3 * positiveDelta;
    return Math.random() < upgradeChance ? 'veryPositive' : 'neutral';
  } else if (lastCondition === 'negative') {
    const upgradeChance = 0.3 * negativeDelta;
    return Math.random() < upgradeChance ? 'veryNegative' : 'neutral';
  }

  let changeCondition = false;

  if (
    progress.condition === 'neutral' &&
    progress.nextConditions.every((condition) => condition === 'neutral')
  ) {
    changeCondition = true;
  } else {
    let neutralCount = 0;
    for (let i = progress.nextConditions.length - 1; i >= 0; i--) {
      if (progress.nextConditions[i] === 'neutral') {
        neutralCount++;
      } else {
        break;
      }
    }

    changeCondition =
      Math.random() < neutralCount * (0.15 + 0.15 * Math.max(negativeDelta, positiveDelta));
  }

  if (!changeCondition) {
    return 'neutral';
  }

  // Randomly select a positive/negative based on the current harmony. -100 = always negative, 100 = always positive
  const positiveChance = (progress.harmony + 100) / 200;
  const roll = Math.random();

  return roll < positiveChance ? 'positive' : 'negative';
};

export const processTurn = (
  entity: CraftingEntity,
  progress: ProgressState,
  state: CraftingState,
  recipe: CraftingRecipeStats,
  technique: CraftingTechnique,
  buffsToProcess: Set<string>,
  actionResolution?: CraftingActionResolution,
) => {
  entity.techniques = entity.techniques.map((e) => {
    if (e.currentCooldown > 0 || e.justClicked) {
      const newE = { ...e };
      newE.currentCooldown--;
      newE.justClicked = undefined;
      return newE;
    } else {
      return e;
    }
  });

  for (const buff of entity.buffs) {
    if (buffsToProcess.has(buff.name)) {
      doExecuteBuff(buff, entity, recipe, progress, state, technique.type);
    }
  }

  const variables = getCraftingVariables(entity, recipe, progress);

  const currentCondition = progress.condition;
  const nextCondition = progress.nextConditions[0];

  state.craftingLog.push(
    t(
      '<br/><h3>Condition: <span style="color: {currentColor}">{currentName}</span> → <span style="color: {nextColor}">{nextName}</span></h3>',
      {
        currentColor: craftingConditionToColour[currentCondition],
        currentName: t(craftingConditionToName[currentCondition], {}, 'craftingCondition'),
        nextColor: craftingConditionToColour[nextCondition],
        nextName: t(craftingConditionToName[nextCondition], {}, 'craftingCondition'),
      },
    ),
  );

  progress.harmonyTypeData = progress.harmonyTypeData || { recommendedTechniqueTypes: [] };

  if (state.recipe?.isSublimeCraft) {
    const harmonyType = state.recipeStats!.harmonyType;
    const harmonyConfig = harmonyConfigs[harmonyType];
    harmonyConfig.processEffect(
      progress.harmonyTypeData,
      technique,
      progress,
      entity,
      state,
      actionResolution,
    );
  }

  progress.condition = nextCondition;

  progress.nextConditions.shift();
  progress.nextConditions.push(getNextCondition(progress, entity));

  // A sealed ceiling drops every single action, so the techniques that normally
  // buy their way out of the drop (the condition-gated set, Cascading Fusion,
  // the stabilizes) pay it like everything else.
  if (!technique.noMaxStabilityLoss || isMaxStabilitySealed(entity)) {
    changeMaxStability(-1, entity, progress, entity.animations, recipe, state);
  }
  progress.stabilityPenalty = Math.ceil(progress.stabilityPenalty);
  if (progress.stabilityPenalty > recipe.stability) {
    progress.stabilityPenalty = recipe.stability;
  } else if (progress.stabilityPenalty < 0) {
    progress.stabilityPenalty = 0;
  }

  if (progress.stability < 0) {
    progress.stability = 0;
  } else if (progress.stability > recipe.stability - progress.stabilityPenalty) {
    progress.stability = state.recipeStats!.stability - progress.stabilityPenalty;
  }
  progress.stability = Math.floor(progress.stability);

  const maxStepsBoost = getMaxStepsBoost(entity);
  const { flat: maxPerfection } = getMaxPerfection(
    state.recipe!,
    state.recipeStats!,
    entity.realm,
    maxStepsBoost,
  );

  if (progress.perfection < 0) {
    progress.perfection = 0;
  } else if (progress.perfection > maxPerfection) {
    progress.perfection = maxPerfection;
  }
  progress.perfection = Math.floor(progress.perfection);

  const { flat: maxcompletion } = getMaxCompletion(
    state.recipe!,
    state.recipeStats!,
    entity.realm,
    maxStepsBoost,
  );

  if (progress.completion < 0) {
    progress.completion = 0;
  } else if (progress.completion > maxcompletion) {
    progress.completion = maxcompletion;
  }
  progress.completion = Math.floor(progress.completion);

  entity.stats.pool = Math.floor(entity.stats.pool);
  if (entity.stats.pool < 0) {
    entity.stats.pool = 0;
  } else if (entity.stats.pool > variables.maxpool) {
    entity.stats.pool = variables.maxpool;
  }

  entity.stats.toxicity = Math.floor(entity.stats.toxicity);
  if (entity.stats.toxicity < 0) {
    entity.stats.toxicity = 0;
  } else if (entity.stats.toxicity > variables.maxtoxicity) {
    entity.stats.toxicity = variables.maxtoxicity;
  }

  const completionBonus = getBonusAndChance(progress.completion, state.recipeStats!.completion);
  entity.buffs = entity.buffs.filter((e) => e.name !== COMPLETION_BONUS_BUFF_NAME);
  if (completionBonus.guaranteed > 1) {
    entity.buffs = [
      {
        name: COMPLETION_BONUS_BUFF_NAME,
        stacks: completionBonus.guaranteed - 1,
        icon: completionBonusIcon,
        effects: [],
        animations: [],
        canStack: true,
        onFusion: [],
        onRefine: [],
        displayLocation: 'none',
        stats: {
          perfectionBoost: {
            value: 10,
            stat: undefined,
            scaling: 'stacks',
          },
        },
      },
      ...entity.buffs,
    ];
  }

  if (progress.harmony < -100) {
    progress.harmony = -100;
  } else if (progress.harmony > 100) {
    progress.harmony = 100;
  }

  state.consumedPills = 0;
  technique.justClicked = true;
  progress.step++;

  // Keep the action counter buff in lockstep with the step counter so the
  // player can see exactly how many actions remain before the
  // <name>Turbid Qi</name> soft cap kicks in. The buff ships at 100 stacks and
  // ticks down to 0 over the first TURBID_QI_START_STEP actions, at which
  // point Turbid Qi begins accumulating below.
  const counter = entity.buffs.find((b) => b.name === craftingActionsCounter.name);
  if (counter) {
    counter.stacks = Math.max(0, TURBID_QI_START_STEP - progress.step);
  }

  if (progress.step >= TURBID_QI_START_STEP && progress.step % TURBID_QI_INTERVAL === 0) {
    createBuff(turbidQiBuff, 1, entity, entity.animations, state);
  }

  // Snapshot cumulative effect tracking and buff stacks for the step-by-step results graphs.
  captureStepSnapshot(entity, progress);
};

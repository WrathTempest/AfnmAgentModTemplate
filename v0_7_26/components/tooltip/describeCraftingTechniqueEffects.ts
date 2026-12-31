import { CraftingTechniqueEffect } from '../../types/craftingTechnique';
import { describeCraftingTechniqueCondition } from './describeCraftingTechniqueCondition';
import { describeScaling } from './describeScaling';
import { CraftingBuff } from '../../types/craftingBuff';
import { getGlobalLanguage } from '../../util/translation';
import {
  asAmount,
  asBuff,
  asStacks,
  calculateActualNumber,
  scalingBonusSuffix,
  substituteTemplatePlaceholders,
} from './tooltipUtils';

const applyPositiveBoost = (amount: number, boost: number | undefined): number =>
  amount > 0 && boost ? Math.floor(amount * (1 + boost / 100)) : amount;
const formatPercentage = (amount: number): string =>
  amount.toLocaleString(getGlobalLanguage(), { maximumFractionDigits: 2 });

/**
 * Generates a substituted tooltip template for crafting technique effects.
 * Returns the template with placeholders substituted but NOT translated.
 * Translation happens at the end in getCraftingTechniqueTooltipString.
 *
 * `triggeredEffects` are walked so their template values populate the same
 * alias set as the main `effects` block: kind-keyed (`{createBuff.amount}`),
 * indexed (`{trigger0.[0].amount}`), and bare (`{amount}`). Without this
 * pass a crafting technique's authored tooltip can only read its top-level
 * `effects`, and any `{createBuff.amount}` reference inside a triggered
 * block leaves the placeholder unsubstituted.
 */
export const describeCraftingTechniqueEffects = (
  template: string | undefined,
  effects: CraftingTechniqueEffect[],
  addBuff: (buff: CraftingBuff) => void,
  variables: Record<string, number>,
  triggeredEffects: { trigger: string; effects: CraftingTechniqueEffect[] }[] = [],
): string => {
  const templateValues = new Map<string, string>();

  // Populates `templateValues` for a single effect. `prefix` lets the same
  // helper serve both the main `effects` block (where prefix is '' so the
  // existing unprefixed keys still resolve) and each `triggeredEffects`
  // block (where the prefix namespaces the keys so two createBuff effects
  // in different blocks don't clobber each other's `{createBuff.amount}`).
  const addSingleEffect = (effect: CraftingTechniqueEffect, prefix: string, i: number) => {
    const addTemplateValue = (key: string, value: string, rawVal: number) => {
      templateValues.set(`${prefix}[${i}].${key}`, value);
      templateValues.set(`${prefix}${effect.kind}.${key}`, value);
      templateValues.set(`${prefix}${key}`, value);
      templateValues.set(`${prefix}${effect.kind}`, value);

      if (prefix === '') {
        // Mirror the original unprefixed keys for the main effects block so
        // existing authored tooltips that read `{createBuff.amount}` (no
        // prefix) keep resolving the same way they always have.
        templateValues.set(`[${i}].${key}`, value);
        templateValues.set(`${effect.kind}.${key}`, value);
        templateValues.set(key, value);
        templateValues.set(effect.kind, value);

        templateValues.set(`[${i}].${key}.value`, rawVal.toString());
        templateValues.set(`${effect.kind}.${key}.value`, rawVal.toString());
      }
    };

    if (effect.condition) {
      addTemplateValue(
        `condition`,
        describeCraftingTechniqueCondition(effect.condition, addBuff) + ' ',
        0,
      );
    } else {
      templateValues.set(`${prefix}[${i}].condition`, '');
      if (prefix === '') {
        templateValues.set(`[${i}].condition`, '');
      }
    }

    switch (effect.kind) {
      case 'completion':
      case 'perfection':
        let changeNum = calculateActualNumber(effect.amount, variables);
        if (changeNum < 0 && effect.amount.value > 0) {
          changeNum = 0;
        }
        changeNum = applyPositiveBoost(
          changeNum,
          effect.kind === 'completion'
            ? variables['completionBoost']
            : variables['perfectionBoost'],
        );
        addTemplateValue(
          `amount`,
          asAmount(changeNum) + scalingBonusSuffix(effect.amount, variables),
          effect.amount.value,
        );
        addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables), 0);
        break;
      case 'stability':
      case 'pool':
      case 'cleanseToxicity':
      case 'maxStability':
        let displayedAmount = calculateActualNumber(effect.amount, variables);
        if (effect.kind === 'stability' || effect.kind === 'pool') {
          displayedAmount = applyPositiveBoost(
            displayedAmount,
            effect.kind === 'stability' ? variables['stabilityBoost'] : variables['qiBoost'],
          );
        }
        addTemplateValue(
          `amount`,
          asAmount(displayedAmount) + scalingBonusSuffix(effect.amount, variables),
          effect.amount.value,
        );
        addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables), 0);
        break;
      case 'modifyBuffGroup':
        addTemplateValue(
          `amount`,
          asStacks(calculateActualNumber(effect.amount, variables)),
          effect.amount.value,
        );
        addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables), 0);
        break;
      case 'createBuff':
      case 'consumeBuff':
        addBuff(effect.buff);
        // `amount` mirrors `stacks` so an authored tooltip can refer to the
        // createBuff's stack count with either name. The existing
        // auto-generated template uses `stacks`, but author-written tooltips
        // (especially those reaching into a triggered block via `{trigger0.
        // createBuff.amount}`) want a uniform `{createBuff.amount}` form.
        addTemplateValue(
          `amount`,
          asStacks(calculateActualNumber(effect.stacks, variables)),
          effect.stacks.value,
        );
        addTemplateValue(
          `stacks`,
          asStacks(calculateActualNumber(effect.stacks, variables)),
          effect.stacks.value,
        );
        addTemplateValue(`stacks.scaling`, describeScaling(effect.stacks, variables), 0);
        addTemplateValue(`buff`, asBuff(effect.buff), 0);
        break;
    }
  };

  // Main effects: prefix is empty so existing keys resolve unchanged.
  for (let i = 0; i < effects.length; i++) {
    addSingleEffect(effects[i], '', i);
  }

  // Triggered effects: each block is namespaced by its trigger string so
  // two blocks with the same effect kind don't overwrite each other's
  // aliases. `trigger0.createBuff.amount` is the form an authored tooltip
  // reaches into the first triggered block with; `trigger0.stackGained.
  // Pressure.createBuff.amount` is the same key with the trigger spelled
  // out, mirroring the combat-side pattern in describeTechniqueEffects.
  triggeredEffects.forEach((triggered, blockIndex) => {
    const blockPrefix = `trigger${blockIndex}.`;
    const triggerPrefix = `${blockPrefix}${triggered.trigger}.`;
    for (let i = 0; i < triggered.effects.length; i++) {
      const effect = triggered.effects[i];
      addSingleEffect(effect, blockPrefix, i);
      addSingleEffect(effect, triggerPrefix, i);
    }
  });

  if (!template) {
    const templateParts: string[] = [];

    for (let i = 0; i < effects.length; i++) {
      const effect = effects[i];

      switch (effect.kind) {
        case 'completion':
        case 'perfection':
          templateParts.push(
            `{[${i}].condition}increase ${effect.kind} by {[${i}].amount}{[${i}].amount.scaling}`,
          );
          break;
        case 'stability':
          templateParts.push(
            `{[${i}].condition}restore stability by {[${i}].amount}{[${i}].amount.scaling}`,
          );
          break;
        case 'maxStability':
          if (effect.amount.value < 0) {
            templateParts.push(
              `{[${i}].condition}reduce maximum stability by <num>${Math.floor(effect.amount.value * -1)}</num>{[${i}].amount.scaling}`,
            );
          } else {
            templateParts.push(
              `{[${i}].condition}restore maximum stability by {[${i}].amount}{[${i}].amount.scaling}`,
            );
          }
          break;
        case 'pool':
          if (effect.amount.stat === 'maxpool') {
            const percentage = formatPercentage(
              applyPositiveBoost(effect.amount.value * 100, variables['qiBoost']),
            );
            templateParts.push(
              `{[${i}].condition}restore Qi Pool by <num>${percentage}%</num>{[${i}].amount.scaling}`,
            );
          } else {
            templateParts.push(
              `{[${i}].condition}restore Qi Pool by {[${i}].amount}{[${i}].amount.scaling}`,
            );
          }
          break;
        case 'createBuff':
          templateParts.push(
            `{[${i}].condition}gain {[${i}].stacks} of {[${i}].buff}{[${i}].stacks.scaling}`,
          );
          break;
        case 'consumeBuff':
          if (effect.stacks.value === 1 && effect.stacks.scaling === effect.buff.name) {
            templateParts.push(`{[${i}].condition}remove all {[${i}].buff}`);
          } else {
            templateParts.push(
              `{[${i}].condition}remove {[${i}].stacks} of {[${i}].buff}{[${i}].stacks.scaling}`,
            );
          }

          break;
        case 'cleanseToxicity':
          if (effect.amount.stat === 'maxtoxicity') {
            templateParts.push(
              `{[${i}].condition}cleanse <num>${Math.floor(effect.amount.value * 100)}%</num> toxicity{[${i}].amount.scaling}`,
            );
          } else {
            templateParts.push(
              `{[${i}].condition}cleanse {[${i}].amount} toxicity{[${i}].amount.scaling}`,
            );
          }
          break;
        case 'modifyBuffGroup':
          templateParts.push(
            `{[${i}].condition}add {[${i}].amount} to ${
              effect.mode === 'random'
                ? `a random <name>${effect.group}</name> buff currently active`
                : `every <name>${effect.group}</name> buff currently active`
            }`,
          );
          break;
      }
    }

    template = templateParts.join(' and ').trim();
  }

  // Substitute all placeholders to get the fully expanded text
  return substituteTemplatePlaceholders(template, templateValues);
};

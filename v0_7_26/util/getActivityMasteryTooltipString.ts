import { describeChance } from '../components/tooltip/describeCraftingTechniqueCondition';
import {
  IntimateMasteryBuff,
  IntimateResource,
  IntimateMasteryEffect,
  satisfactionLossPerTurn,
  IntimateTechnique,
} from '../types/dualCultivation';
import type { ActivityTechnique, ResolvedActivityMastery } from './activityMastery';
import {
  formatMasteryTooltip,
  getCraftingMasteryTooltipString,
} from './getCraftingMasteryTooltipString';
import { t } from './translation';

function describeIntimateBuff(buff: IntimateMasteryBuff) {
  return buff.stat === 'energyCost'
    ? `Reduce <name>Energy</name> costs by <num>${buff.percentage}%</num>`
    : `Increase <name>Satisfaction</name> gains by <num>${buff.percentage}%</num>`;
}

export function getIntimateMasteryBuffTooltipString(
  buff: IntimateMasteryBuff,
  options?: { rawTemplate?: boolean },
): string {
  return formatMasteryTooltip(describeIntimateBuff(buff) + '.', options?.rawTemplate);
}

function describeIntimateEffect(effect: IntimateMasteryEffect): string {
  if (effect.kind === 'createBuff') {
    const { buff } = effect;
    const duration =
      buff.duration === 2
        ? 'for this technique and the next'
        : `for <num>${buff.duration}</num> turns`;
    return `${describeIntimateBuff(buff)} ${duration}.`;
  }
  const chance = describeChance(effect.condition.percentage);
  switch (effect.kind) {
    case 'energyRefund':
      return `${chance} recover <num>${effect.amount}</num> <name>Energy</name>.`;
    case 'satisfaction':
      return `${chance} gain <num>${effect.amount}</num> extra <name>Satisfaction</name>.`;
    case 'reduceLoss':
      return `${chance} reduce <name>Satisfaction</name> loss by <num>${effect.amount}</num>.`;
  }
}

export function masteryResource({
  mastery,
}: ResolvedActivityMastery): IntimateResource | undefined {
  if (mastery?.kind !== 'upgrade') return;
  const key = mastery.upgradeKey;
  if (key === 'excitement' || key === 'harmony' || key === 'rhythm') return key;
}

export function getIntimateLossTooltip(technique: IntimateTechnique) {
  if (technique.effects.some((e) => e.kind === 'satisfaction')) return '';
  return t('Lose <num>{amount}</num> <name>Satisfaction</name> at the end of the turn.', {
    amount: technique.satisfactionLoss ?? satisfactionLossPerTurn,
  });
}

export function getActivityMasteryTooltipString(
  { mastery }: ResolvedActivityMastery,
  technique: ActivityTechnique,
  options?: { rawTemplate?: boolean },
): string {
  if (!mastery) return t('Mastery not found.');
  const rawTemplate = options?.rawTemplate;
  let description: string;
  switch (mastery.kind) {
    case 'upgrade':
      return getCraftingMasteryTooltipString(mastery, { rawTemplate });
    case 'bidPower':
      description = `${describeChance(mastery.percentage)} recover <num>${mastery.amount}</num> <name>Bid Power</name>.`;
      break;
    case 'bigSpender':
      description = `${describeChance(mastery.percentage)} gain <num>${mastery.amount}</num> <name>Big Spender</name>.`;
      break;
    case 'desire': {
      const increase = technique.effects.some((e) => e.kind === 'desire' && e.desireChange < 0);
      description = increase
        ? `Increase <name>Desire</name> by an additional <num>${mastery.change}</num>.`
        : `Reduce <name>Desire</name> by an additional <num>${mastery.change}</num>.`;
      break;
    }
    case 'energyCost':
      description = `Reduce <name>Energy</name> cost by <num>${mastery.percentage}%</num>.`;
      break;
    case 'satisfaction':
      description = `Increase <name>Satisfaction</name> gained by <num>${mastery.percentage}%</num>.`;
      break;
    case 'reduceLoss':
      description = `Reduce <name>Satisfaction</name> loss by <num>${mastery.percentage}%</num>.`;
      break;
    case 'effect':
      description = mastery.effects.map(describeIntimateEffect).join(' ');
      break;
  }
  return formatMasteryTooltip(description, rawTemplate);
}

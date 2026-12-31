import { IntimateTechniqueEffect, IntimateResource } from '../../types/dualCultivation';
import { asAmount, substituteTemplatePlaceholders } from './tooltipUtils';

/**
 * Generates a substituted tooltip template for intimate technique effects.
 * Returns the template with placeholders substituted but NOT translated.
 * Translation happens at the end in getIntimateTechniqueTooltipString.
 */
export const describeIntimateTechniqueEffects = (
  template: string | undefined,
  effects: IntimateTechniqueEffect[],
  resources: Record<IntimateResource, number>,
  typeMultiplier: number,
  satisfactionMultiplier = 1,
): string => {
  const templateValues = new Map<string, string>();

  for (let i = 0; i < effects.length; i++) {
    const effect = effects[i];

    const addTemplateValue = (key: string, value: string) => {
      templateValues.set(`[${i}].${key}`, value);
      templateValues.set(`${effect.kind}.${key}`, value);
      templateValues.set(key, value);
      templateValues.set(effect.kind, value);
    };

    let amount = effect.amount;
    if (effect.kind === 'satisfaction') {
      amount *= 1 + typeMultiplier;
      if (resources.excitement > 0) {
        amount += amount * resources.excitement * 0.1;
      }
      if (amount > 0) {
        amount *= satisfactionMultiplier;
      }
    }

    const formattedAmount = Math.floor(Math.abs(amount));

    addTemplateValue('amount', asAmount(formattedAmount));

    switch (effect.kind) {
      case 'satisfaction':
        addTemplateValue('verb', amount >= 0 ? 'gain' : 'lose');
        addTemplateValue('resource', 'satisfaction');
        break;
      case 'pain':
        addTemplateValue('verb', amount >= 0 ? 'inflict' : 'remove');
        addTemplateValue('resource', 'pain');
        break;
      case 'harmony':
        addTemplateValue('verb', amount >= 0 ? 'gain' : 'lose');
        addTemplateValue('resource', 'harmony');
        break;
      case 'excitement':
        addTemplateValue('verb', amount >= 0 ? 'gain' : 'lose');
        addTemplateValue('resource', 'excitement');
        break;
      case 'rhythm':
        addTemplateValue('verb', amount >= 0 ? 'gain' : 'lose');
        addTemplateValue('resource', 'rhythm');
        break;
    }
  }

  if (!template) {
    const templateParts: string[] = [];

    for (let i = 0; i < effects.length; i++) {
      templateParts.push(`{[${i}].verb} {[${i}].amount} {[${i}].resource}`);
    }

    template = templateParts.join(' and ').trim();
  }

  // Substitute all placeholders to get the fully expanded text
  return substituteTemplatePlaceholders(template, templateValues);
};

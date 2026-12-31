import { describe, expect, test } from 'vitest';
import {
  extractNumericPlaceholders,
  scalingBonusSuffix,
} from './tooltipUtils';
import { insertNumericPlaceholders } from '../../util/translation';
import { expandTooltipTags } from './tooltipTagExpander';

const WITHOUT_SUFFIX = 'Power: <num>+25%</num>';
const WITH_SUFFIX = 'Power: <num>+25%</num> <charisma_scaling>(+30%)</charisma_scaling>';

describe('Charisma scaling tooltip suffix', () => {
  test('is emitted only for fields marked as scaling with Charisma', () => {
    expect(
      scalingBonusSuffix(
        {
          value: 0.25,
          stat: 'power',
          scalesWithCharisma: true,
        },
        { charismaMultiplier: 1.3 },
      ),
    ).toBe(' <charisma_scaling>(+30%)</charisma_scaling>');
    expect(scalingBonusSuffix({ value: 1, stat: undefined }, {})).toBe('');
  });

  test('does not change the translation key and round-trips beside the affected value', () => {
    const withoutSuffix = extractNumericPlaceholders(WITHOUT_SUFFIX);
    const withSuffix = extractNumericPlaceholders(WITH_SUFFIX);

    expect(withSuffix.template).toBe(withoutSuffix.template);
    expect(insertNumericPlaceholders(withSuffix.template, withSuffix.values)).toBe(WITH_SUFFIX);
  });

  test('uses the same styling as item effectiveness', () => {
    expect(expandTooltipTags('<charisma_scaling>(+30%)</charisma_scaling>')).toBe(
      expandTooltipTags('<item_effectiveness>(+30%)</item_effectiveness>'),
    );
  });
});

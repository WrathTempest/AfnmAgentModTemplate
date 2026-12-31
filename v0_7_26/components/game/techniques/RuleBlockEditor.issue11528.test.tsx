// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';

import { RuleBlockEditor } from './RuleBlockEditor';
import type { RuleConditionValueOption } from './RuleBlockEditor';
import { SfxManagerContext } from '../../audio/AudioManagerContext';

const ORDERED_ENUM: RuleConditionValueOption[] = [
  { value: 0, label: 'Tier 0', ordered: true },
  { value: 1, label: 'Tier 1', ordered: true },
  { value: 2, label: 'Tier 2', ordered: true },
];

const UNORDERED_ENUM: RuleConditionValueOption[] = [
  { value: 0, label: 'State A' },
  { value: 1, label: 'State B' },
];

beforeAll(() => {
  // @ts-ignore - test-only global assignment
  global.t = (key: string, params?: Record<string, unknown>) => {
    if (params) {
      return key.replace(/{(\w+)}/g, (_, k) => String(params[k] ?? ''));
    }
    return key;
  };
});

afterEach(cleanup);

const renderWithCondition = (conditionKey: string, options: RuleConditionValueOption[]) => {
  return render(
    <SfxManagerContext.Provider value={{ playSfx: () => undefined }}>
      <RuleBlockEditor
        value={{
          blocks: [
            {
              conditions: [{ condition: conditionKey, check: '==', value: options[0].value }],
            },
          ],
          rootOperator: 'AND',
        }}
        onChange={() => undefined}
        conditionKeys={[conditionKey]}
        conditionDisplayNames={{ [conditionKey]: conditionKey }}
        enumOptionsFor={(condition: string) =>
          condition === conditionKey ? options : undefined
        }
      />
    </SfxManagerContext.Provider>,
  );
};

const openOperatorMenu = () => {
  const operatorField = screen.getAllByRole('combobox')[2];
  if (!operatorField) throw new Error('comparison dropdown not rendered');
  act(() => {
    fireEvent.mouseDown(operatorField);
  });
};

describe('RuleBlockEditor operator set for ordered enum conditions (issue #11528)', () => {
  it('exposes every comparison operator when the enum is flagged ordered', () => {
    renderWithCondition('Ordered Enum', ORDERED_ENUM);
    openOperatorMenu();
    const operatorMenu = within(screen.getByRole('menu'));
    const expectedOperators = [
      '< is less than',
      '<= is less than or equal to',
      '== is equal to',
      '!= is not equal to',
      '>= is greater than or equal to',
      '> is greater than',
    ];
    for (const operator of expectedOperators) {
      expect(operatorMenu.getByText(operator)).not.toBeNull();
    }
  });

  it('keeps unordered enums equality-only so crafting-state conditions stay scoped', () => {
    renderWithCondition('Flag-backed Enum', UNORDERED_ENUM);
    openOperatorMenu();
    const operatorMenu = within(screen.getByRole('menu'));
    expect(operatorMenu.getByText('== is equal to')).not.toBeNull();
    expect(operatorMenu.getByText('!= is not equal to')).not.toBeNull();
    expect(operatorMenu.queryByText('< is less than')).toBeNull();
    expect(operatorMenu.queryByText('> is greater than')).toBeNull();
  });
});

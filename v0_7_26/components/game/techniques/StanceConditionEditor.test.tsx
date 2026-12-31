// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { editableRuleBlocks } from '../../../util/storedRuleUtils';
import { SfxManagerContext } from '../../audio/AudioManagerContext';
import { StanceConditionEditor } from './StanceConditionEditor';

vi.mock('../../mui/ButtonShineGlow', () => ({ ButtonShineGlow: () => null }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('declares a ratio, offers it in groups and tests a typed condition before saving', () => {
  const save = vi.fn();
  function Editor() {
    const [rule, setRule] = useState(() => editableRuleBlocks(undefined));
    return (
      <SfxManagerContext.Provider value={{ playSfx: () => undefined }}>
        <StanceConditionEditor
          value={rule}
          conditionKeys={['Health', 'Blood Reservoir', 'Blood Corruption']}
          onChange={setRule}
          onMaxCountChange={() => undefined}
          onSave={() => save(rule)}
          saveLabel="Save rule"
        />
      </SfxManagerContext.Provider>
    );
  }
  let now = Date.now();
  vi.spyOn(Date, 'now').mockImplementation(() => now);
  const click = (name: string | RegExp) => {
    now += 400;
    fireEvent.click(screen.getByRole('button', { name }));
  };
  const change = (name: string, value: string) =>
    fireEvent.change(screen.getByLabelText(name), { target: { value } });
  render(<Editor />);
  expect(screen.queryByLabelText('Expression')).toBeNull();
  expect(screen.queryByRole('status')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Add variable' })).toBeNull();
  click('Advanced');
  click('Add variable');
  change('Name', 'ratio');
  change('Formula', 'Blood_Reservoir /');
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Save rule' }).hasAttribute('disabled')).toBe(true);
  const formula = 'Blood_Reservoir / max(1, Blood_Corruption)';
  change('Formula', formula);
  click('Back to groups');
  fireEvent.mouseDown(screen.getAllByRole('combobox')[1]);
  fireEvent.click(within(screen.getByRole('menu')).getByText('ratio'));
  click('Advanced');
  expect(screen.getByDisplayValue('ratio < 50')).toBeTruthy();
  change('Expression', 'ratio < 2.5');
  change('Blood_Corruption', '4');
  change('Blood_Reservoir', '9');
  expect(screen.getByRole('status').textContent).toBe('True');
  expect(screen.getByText('ratio = 2.25')).toBeTruthy();
  change('Blood_Reservoir', '10');
  expect(screen.getByRole('status').textContent).toBe('False');
  click('Back to groups');
  expect(screen.queryByLabelText('Expression')).toBeNull();
  click('Advanced');
  expect(screen.getByDisplayValue('ratio < 2.5')).toBeTruthy();
  expect(screen.getByRole('status').textContent).toBe('False');
  click('Save rule');
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      expression: 'ratio < 2.5',
      vars: [{ name: 'ratio', expression: formula }],
    }),
  );
});

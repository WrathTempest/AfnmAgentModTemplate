// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { KeybindingsProvider, useKeybindings } from '../../contexts/keybindings/KeybindingsContext';
import { buildKeybindingFromEvent, getKeyDisplayName } from '../../../types/keybindings';
import KeybindingProvider from './KeybindingProvider';
import { useKeybinding } from './useKeybinding';
import { listGameActions } from '../../../mcp/gameActions';

afterEach(cleanup);

it('dispatches either plus key once and respects rebinding the combat shortcut', () => {
  const increase = vi.fn();
  const physical = vi.fn();
  function Controls() {
    const { bindings, setKeybinding } = useKeybindings();
    useKeybinding(0, { '+': increase }, false, 'combat');
    useKeybinding(0, { 'Shift+=': physical });
    return (
      <button onClick={() => setKeybinding('combatIncreaseSpeed', 'p')}>
        {getKeyDisplayName(bindings.combatIncreaseSpeed)}
      </button>
    );
  }
  const view = render(
    <KeybindingsProvider>
      <KeybindingProvider>
        <Controls />
      </KeybindingProvider>
    </KeybindingsProvider>,
  );
  function press(event: KeyboardEventInit) {
    fireEvent.keyDown(window, event);
    fireEvent.keyUp(window, event);
  }
  const mainPlus = { code: 'Equal', key: '+', shiftKey: true };
  const numpadPlus = { code: 'NumpadAdd', key: '+' };
  const layoutPlus = { code: 'BracketRight', key: '+' };
  for (const event of [mainPlus, numpadPlus, layoutPlus]) {
    expect(buildKeybindingFromEvent(new KeyboardEvent('keydown', event))).toBe('+');
    press(event);
  }
  press({ code: 'Equal', key: '=' });
  press({ ...mainPlus, ctrlKey: true });
  expect(increase).toHaveBeenCalledTimes(3);
  expect(physical).not.toHaveBeenCalled();

  fireEvent.click(view.getByRole('button', { name: '+' }));
  press(mainPlus);
  press(numpadPlus);
  expect(increase).toHaveBeenCalledTimes(3);
  expect(physical).toHaveBeenCalledTimes(1);
  press({ code: 'KeyP', key: 'p' });
  expect(increase).toHaveBeenCalledTimes(4);
});

it('does not expose Escape shortcuts as MCP actions', () => {
  function Controls() {
    useKeybinding(0, { Escape: () => {} });
    useKeybinding(0, { Escape: () => {} }, false, 'combat');
    useKeybinding(0, { Enter: () => {} }, false, 'combat');
    return null;
  }

  render(
    <KeybindingsProvider>
      <KeybindingProvider>
        <Controls />
      </KeybindingProvider>
    </KeybindingsProvider>,
  );

  const labels = z
    .array(z.object({ label: z.string() }))
    .parse(JSON.parse(listGameActions().text).actions)
    .map(({ label }) => label);
  expect(labels).not.toContain('cancel');
  expect(labels).not.toContain('combatCancel');
  expect(labels).toContain('combatAutoBattle');
});

it('does not dispatch the combat shortcut after an active tooltip lock handles the same key', () => {
  const lockTooltip = vi.fn();
  const toggleCombatLog = vi.fn();

  function Controls() {
    useKeybinding(-1, { l: lockTooltip });
    useKeybinding(0, { l: toggleCombatLog }, false, 'combat');
    return null;
  }

  render(
    <KeybindingsProvider>
      <KeybindingProvider>
        <Controls />
      </KeybindingProvider>
    </KeybindingsProvider>,
  );

  fireEvent.keyDown(window, { code: 'KeyL', key: 'l' });
  fireEvent.keyUp(window, { code: 'KeyL', key: 'l' });

  expect(lockTooltip).toHaveBeenCalledOnce();
  expect(toggleCombatLog).not.toHaveBeenCalled();
});

it('dispatches the combat shortcut when no tooltip lock binding is active', () => {
  const toggleCombatLog = vi.fn();

  function Controls() {
    useKeybinding(0, { l: toggleCombatLog }, false, 'combat');
    return null;
  }

  render(
    <KeybindingsProvider>
      <KeybindingProvider>
        <Controls />
      </KeybindingProvider>
    </KeybindingsProvider>,
  );

  fireEvent.keyDown(window, { code: 'KeyL', key: 'l' });
  fireEvent.keyUp(window, { code: 'KeyL', key: 'l' });

  expect(toggleCombatLog).toHaveBeenCalledOnce();
});

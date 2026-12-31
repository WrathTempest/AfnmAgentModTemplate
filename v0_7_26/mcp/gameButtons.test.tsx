import { GameTooltip } from '../components/tooltip/GameTooltip';
import { Provider, useSelector } from 'react-redux';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { screenTooltipRows } from './gameTooltips';
import { currentScreenText } from './gameSurface';
// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { z } from 'zod';
import { GameButton } from '../components/mui/GameButton';
import { GameDialogDepthContext } from '../components/game/GameDialogDepthContext';
import { listGameActions, performGameAction } from './gameActions';
import { GameFlowBinding } from './GameFlowBinding';
import { choiceFlow } from './choiceFlow';
import { listGameFlows } from './gameFlows';
import { gameFlowQuerySchema } from '../../shared/gameMcp';

vi.mock('../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../components/hooks/keybinding/useKeybinding', () => ({ useKeybinding: () => {} }));

beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, 'checkVisibility', {
    configurable: true,
    value: () => true,
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
const listed = () =>
  z
    .array(z.object({ id: z.string(), label: z.string() }))
    .parse(JSON.parse(listGameActions().text).actions);

it('binds screen flows to their actual dialog scope and excludes hidden surfaces', () => {
  const flow = choiceFlow('mode', 'buy', [{ id: 'sell', label: 'Sell', select: () => {} }]);
  const view = render(
    <>
      <GameDialogDepthContext.Provider value={{ depth: 3, priority: 3 }}>
        <GameFlowBinding flow={flow} />
        <GameButton onClick={() => {}}>Close</GameButton>
      </GameDialogDepthContext.Provider>
      <div aria-hidden="true">
        <GameFlowBinding flow={choiceFlow('hidden', '', [])} />
      </div>
    </>,
  );
  const result = JSON.parse(listGameFlows(gameFlowQuerySchema.parse({})).text);
  expect(result.total).toBe(1);
  expect(result.data['0'].name).toBe('mode');
  view.unmount();
  expect(JSON.parse(listGameFlows(gameFlowQuerySchema.parse({})).text).total).toBe(0);
});

it('invokes the existing callback and rechecks disabled and changed buttons', () => {
  const run = vi.fn(() => {});
  const view = render(<GameButton onClick={run}>Continue</GameButton>);
  const id = listed()[0].id;
  view.rerender(
    <GameButton onClick={run} disabled>
      Continue
    </GameButton>,
  );
  expect(performGameAction(id).isError).toBe(true);
  expect(run).not.toHaveBeenCalled();
  view.rerender(<GameButton onClick={run}>Continue</GameButton>);
  listed();
  expect(performGameAction(id).isError).not.toBe(true);
  expect(run).toHaveBeenCalledTimes(1);
});

it('excludes MCP configuration and event-dependent callbacks and respects dialog priority', () => {
  render(
    <>
      <GameButton onClick={() => {}}>Travel</GameButton>
      <GameButton onClick={(event) => event.preventDefault()}>Mouse action</GameButton>
      <div data-mcp-exclude>
        <GameButton onClick={() => {}}>Disable MCP</GameButton>
      </div>
      <GameDialogDepthContext.Provider value={{ depth: 2, priority: 2 }}>
        <GameButton onClick={() => {}}>Choose</GameButton>
      </GameDialogDepthContext.Provider>
    </>,
  );
  expect(listed().map((entry) => entry.label)).toEqual(['Choose']);
});

it('blocks background actions and flows beneath a custom modal, then restores them', () => {
  const view = render(
    <>
      <GameButton onClick={() => {}}>Background</GameButton>
      <GameFlowBinding flow={choiceFlow('background', '', [])} />
      <div data-controller-modal>
        <GameButton onClick={() => {}}>Modal</GameButton>
        <GameFlowBinding flow={choiceFlow('modal', '', [])} />
      </div>
    </>,
  );
  expect(listed().map((entry) => entry.label)).toEqual(['Modal']);
  expect(JSON.parse(listGameFlows(gameFlowQuerySchema.parse({})).text).data['0'].name).toBe(
    'modal',
  );
  view.rerender(<GameButton onClick={() => {}}>Background</GameButton>);
  expect(listed().map((entry) => entry.label)).toEqual(['Background']);
});

it('uses the deepest visible overlay inside the active native dialog', () => {
  render(
    <>
      <GameButton onClick={() => {}}>Background</GameButton>
      <dialog open>
        <GameButton onClick={() => {}}>Dialog</GameButton>
        <div className="MuiModal-root">
          <GameButton onClick={() => {}}>Picker</GameButton>
        </div>
        <div className="MuiModal-root" aria-hidden="true">
          <GameButton onClick={() => {}}>Hidden</GameButton>
        </div>
      </dialog>
    </>,
  );
  expect(listed().map((entry) => entry.label)).toEqual(['Picker']);
});

it('reads the active screen as complete bounded text chunks and excludes hidden text', () => {
  const longText = 'visible '.repeat(600).trim();
  render(
    <>
      <p>Background</p>
      <dialog open>
        <p>{longText}</p>
        <p aria-hidden="true">Secret</p>
        <p data-mcp-exclude>Agent settings</p>
      </dialog>
    </>,
  );
  const rows = currentScreenText();
  expect(rows).toHaveLength(5);
  expect(rows.map((row) => row.text).join('')).toBe(longText);
  expect(rows.every((row) => row.text.length <= 1000)).toBe(true);
});

it('includes plain custom labels and text around nested controls', () => {
  render(
    <div>
      <div>Unwrapped resource label</div>
      <p>
        Spend <button>Ten</button> stones
      </p>
    </div>,
  );
  const text = currentScreenText()
    .map((row) => row.text)
    .join(' ');
  expect(text).toContain('Unwrapped resource label');
  expect(text).toContain('Spend');
  expect(text).toContain('Ten');
  expect(text).toContain('stones');
});

it('reads tooltip providers lazily with their Redux context and excludes background tooltips', () => {
  const slice = createSlice({ name: 'tooltip', initialState: { value: 12 }, reducers: {} });
  const store = configureStore({ reducer: slice.reducer });
  const TooltipValue = () => (
    <p>Current cost {useSelector((state: { value: number }) => state.value)}</p>
  );
  const provider = vi.fn(() => <TooltipValue />);
  render(
    <Provider store={store}>
      <GameTooltip provider={() => <p>Background effect</p>}>
        <span>Background tooltip</span>
      </GameTooltip>
      <dialog open>
        <GameTooltip provider={provider}>
          <span>Cost details</span>
        </GameTooltip>
      </dialog>
    </Provider>,
  );
  const rows = screenTooltipRows();
  expect(rows).toHaveLength(1);
  expect(provider).not.toHaveBeenCalled();
  expect(rows[0].details().text).toBe('Current cost 12');
  expect(provider).toHaveBeenCalledOnce();
});

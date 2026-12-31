// @vitest-environment jsdom
import React, { useRef, useState } from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ControllerProvider } from './ControllerProvider';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { useControllerActions } from './useControllerActions';
import { TextField } from '@mui/material';
import { BugReportDialog } from '../game/BugReportDialog';
import { GameDialog } from '../game/GameDialog';
import { controllerScope } from './controllerDom';
import type { ControllerTextInputResult } from '../../types/controller';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { ControllerSettingsDialog } from './ControllerSettingsDialog';
import { ClearSaveContext } from '../contexts/saves/SaveRouterData';
import { SaveBackupContext } from '../contexts/saves/SaveBackupContext';
import { AnalyticsContext } from '../hooks/analytics/AnalyticsContext';
import { useVictoryDialogVisibility } from '../../screens/combat/useVictoryDialogVisibility';

vi.mock('../game/ControlsComponent', () => ({ ControlsComponent: () => null }));
vi.mock('../game/OptionsComponent', () => ({ OptionsComponent: () => null }));
vi.mock('../game/PlayerComponent', () => ({ default: () => null }));
vi.mock('../../mod/ModUISlot', () => ({ ModUISlot: () => null }));
vi.mock('../../store/slices/tutorialSlice', () => ({
  advanceTutorial: vi.fn(),
  skipTutorial: vi.fn(),
}));
vi.mock('../audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../game/useToast', () => ({ useToast: () => ({ showToast: vi.fn() }) }));
vi.mock('../hooks/analytics/AnalyticsService', () => ({ getAnalyticsService: () => null }));
vi.mock('../game/ScreenshotAnnotator', () => ({ ScreenshotAnnotator: () => null }));

let pressed: number[] = [];
let axes = [0, 0, 0, 0];
let gamepadMapping: Gamepad['mapping'] = 'standard';
const originalGamepads = Object.getOwnPropertyDescriptor(navigator, 'getGamepads');
const originalScrollIntoView = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  'scrollIntoView',
);
const originalShowModal = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal');
const originalClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');

beforeEach(() => {
  vi.useFakeTimers();
  pressed = [];
  axes = [0, 0, 0, 0];
  gamepadMapping = 'standard';
  vi.spyOn(document, 'hasFocus').mockReturnValue(true);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    if (this === document.body) return new DOMRect(0, 0, 1280, 800);
    return new DOMRect(Number(this.dataset.left ?? 0), Number(this.dataset.top ?? 0), 80, 40);
  });
  vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue(
    Object.assign([new DOMRect(0, 0, 80, 40)], { item: () => new DOMRect(0, 0, 80, 40) }),
  );
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
    window.setTimeout(() => callback(performance.now()), 16),
  );
  vi.stubGlobal('cancelAnimationFrame', (id: number) => window.clearTimeout(id));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  });
  Object.defineProperty(navigator, 'getGamepads', {
    configurable: true,
    value: () => [
      {
        id: 'Xbox test',
        index: 0,
        connected: true,
        mapping: gamepadMapping,
        axes,
        buttons: Array.from({ length: 17 }, (_, index) => ({ pressed: pressed.includes(index) })),
      },
    ],
  });
});

it.each([false, true])(
  'does not measure controller scopes while idle (connected: %s)',
  async (connected) => {
    if (!connected)
      Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [] });
    render(
      <ControllerProvider>
        <div data-controller-scope>
          <button>Continue</button>
        </div>
      </ControllerProvider>,
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(64);
    });
    const bounds = vi.mocked(HTMLElement.prototype.getBoundingClientRect);
    bounds.mockClear();
    const queries = vi.spyOn(document, 'querySelectorAll');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(bounds).not.toHaveBeenCalled();
    expect(queries).not.toHaveBeenCalled();
  },
);

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  if (originalGamepads) Object.defineProperty(navigator, 'getGamepads', originalGamepads);
  else Reflect.deleteProperty(navigator, 'getGamepads');
  if (originalScrollIntoView)
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', originalScrollIntoView);
  else Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
  if (originalShowModal)
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', originalShowModal);
  else Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  if (originalClose) Object.defineProperty(HTMLDialogElement.prototype, 'close', originalClose);
  else Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
});

async function activate(button = 12) {
  pressed = [button];
  await act(async () => {
    await vi.advanceTimersByTimeAsync(40);
  });
  pressed = [];
  await act(async () => {
    await vi.advanceTimersByTimeAsync(40);
  });
}

it('resolves an unfocused screen submit action only when R3 is newly pressed', async () => {
  const submit = vi.fn();
  function Screen() {
    const ref = useRef<HTMLDivElement>(null);
    useControllerActions(ref, { submit: { label: 'Submit', run: submit } });
    return (
      <div ref={ref} data-controller-scope data-controller-screen-actions>
        <button>Continue</button>
      </div>
    );
  }
  render(
    <ControllerProvider>
      <Screen />
    </ControllerProvider>,
  );
  pressed = [11];
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000);
  });
  expect(submit).toHaveBeenCalledOnce();
  pressed = [];
  await act(async () => {
    await vi.advanceTimersByTimeAsync(32);
  });
  await activate(11);
  expect(submit).toHaveBeenCalledTimes(2);
});

function renderButtons() {
  return render(
    <ControllerProvider>
      <button>First</button>
      <button data-left="100">Second</button>
    </ControllerProvider>,
  );
}

describe('controller input mode', () => {
  it.each(Array.from({ length: 17 }, (_, index) => index))(
    'restores the hidden victory dialog with controller button %i without activating it',
    async (button) => {
      const claim = vi.fn();
      function Victory() {
        const { hidden, hide } = useVictoryDialogVisibility();
        return (
          <div role="dialog" data-hidden={hidden}>
            <button onClick={hide}>Hide</button>
            <button data-controller-default="true" onClick={claim}>
              Claim
            </button>
          </div>
        );
      }
      const view = render(
        <ControllerProvider>
          <Victory />
        </ControllerProvider>,
      );
      fireEvent.click(view.getByText('Hide'));
      await activate(button);
      expect(view.getByRole('dialog').dataset.hidden).toBe('false');
      expect(claim).not.toHaveBeenCalled();
    },
  );

  it('offers battle screen shortcuts from nested reserve controls and keeps them out of modals', async () => {
    const autoPlace = vi.fn();
    const start = vi.fn();
    const inspect = vi.fn();
    function Reserve() {
      const ref = useRef<HTMLDivElement>(null);
      useControllerActions(ref, { inspect: { label: 'Inspect reserve', run: inspect } });
      return (
        <div ref={ref}>
          <button data-controller-default="true">Reserve unit</button>
        </div>
      );
    }
    function Battle({ modal }: { modal: boolean }) {
      const ref = useRef<HTMLDivElement>(null);
      const [ready, setReady] = useState(false);
      useControllerActions(ref, {
        alternate: {
          label: 'Auto place',
          run: () => {
            autoPlace();
            setReady(true);
          },
        },
        rightTrigger: ready ? { label: 'Fight', run: start } : undefined,
      });
      return (
        <div ref={ref} data-controller-scope="battle" data-controller-screen-actions>
          <Reserve />
          {modal && (
            <div role="dialog" data-controller-modal>
              <button>Dialog control</button>
            </div>
          )}
        </div>
      );
    }
    const content = (modal: boolean) => (
      <ControllerProvider>
        <Battle modal={modal} />
      </ControllerProvider>
    );
    const view = render(content(false));
    await activate(10);
    expect(view.getByText('Reserve unit').dataset.controllerFocus).toBe('true');
    expect(view.getByText('Auto place')).toBeDefined();
    expect(view.queryByText('Fight')).toBeNull();
    await activate(3);
    expect(inspect).toHaveBeenCalledOnce();
    await activate(2);
    expect(autoPlace).toHaveBeenCalledOnce();
    expect(view.getByText('Reserve unit').dataset.controllerFocus).toBe('true');
    expect(view.getByText('Fight')).toBeDefined();
    await activate(7);
    expect(start).toHaveBeenCalledOnce();
    view.rerender(content(true));
    await activate(2);
    await activate(7);
    expect(view.getByText('Dialog control').dataset.controllerFocus).toBe('true');
    expect(view.queryByText('Auto place')).toBeNull();
    expect(view.queryByText('Fight')).toBeNull();
    expect(autoPlace).toHaveBeenCalledOnce();
    expect(start).toHaveBeenCalledOnce();
  });

  it('focuses combat controls without scrolling the clipped arena (issue #12977)', async () => {
    const view = render(
      <ControllerProvider>
        <div data-controller-scope="combat" style={{ overflow: 'hidden' }}>
          <button data-controller-default="true" data-top="900">
            Auto battle
          </button>
        </div>
      </ControllerProvider>,
    );
    const arena = view.getByText('Auto battle').parentElement;
    if (!arena) throw new Error('Missing combat arena');
    Object.defineProperties(arena, {
      scrollHeight: { value: 1800 },
      clientHeight: { value: 800 },
    });
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');

    await activate();

    expect(view.getByText('Auto battle').dataset.controllerFocus).toBe('true');
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(HTMLElement.prototype.scrollIntoView).not.toHaveBeenCalled();
    expect(arena.scrollTop).toBe(0);
  });

  it('still scrolls focused controls into view inside a scrollable list', async () => {
    const view = render(
      <ControllerProvider>
        <div data-controller-scope="items">
          <div style={{ overflowY: 'auto' }}>
            <button data-controller-default="true" data-top="900">
              Choose item
            </button>
          </div>
        </div>
      </ControllerProvider>,
    );
    const scroller = view.getByText('Choose item').parentElement;
    if (!scroller) throw new Error('Missing item scroller');
    Object.defineProperties(scroller, {
      scrollHeight: { value: 1200 },
      clientHeight: { value: 300 },
      getBoundingClientRect: { value: () => new DOMRect(0, 0, 300, 300) },
    });
    Object.defineProperty(view.getByText('Choose item'), 'getBoundingClientRect', {
      value: () => new DOMRect(0, 900 - scroller.scrollTop, 80, 40),
    });

    await activate();

    expect(view.getByText('Choose item').dataset.controllerFocus).toBe('true');
    expect(scroller.scrollTop).toBe(640);
    expect(HTMLElement.prototype.scrollIntoView).not.toHaveBeenCalled();
  });

  it.each([false, true])(
    'defers providers until inspection and keeps comparison working (explicit metadata=%s)',
    async (explicitMetadata) => {
      function Details({ equipped: _equipped }: { equipped?: string }) {
        return <GameTooltipBox>Equippable item details</GameTooltipBox>;
      }
      const provider = vi.fn(() => <Details equipped="Current equipment" />);
      const otherProvider = vi.fn(() => <GameTooltipBox>Other item details</GameTooltipBox>);
      const view = render(
        <ControllerProvider>
          <GameTooltip
            provider={provider}
            controllerComparison={explicitMetadata ? true : undefined}
          >
            <button data-controller-default="true">Item</button>
          </GameTooltip>
          <GameTooltip provider={otherProvider}>
            <button data-top="100">Other item</button>
          </GameTooltip>
        </ControllerProvider>,
      );
      await activate();
      for (let frame = 0; frame < 5; frame++) {
        fireEvent.scroll(document);
        await act(async () => {
          await vi.advanceTimersByTimeAsync(32);
        });
      }
      expect(provider).not.toHaveBeenCalled();
      expect(otherProvider).not.toHaveBeenCalled();

      await activate(3);
      expect(provider).toHaveBeenCalled();
      expect(otherProvider).not.toHaveBeenCalled();
      expect(view.getByRole('dialog', { name: 'Item' })).toBeDefined();
      expect(view.getByText('Compare equipped')).toBeDefined();
      await activate(2);
      expect(view.getByText('Hide comparison')).toBeDefined();
      await activate(1);
      expect(view.queryByRole('dialog')).toBeNull();

      provider.mockClear();
      fireEvent.scroll(document);
      await act(async () => {
        await vi.advanceTimersByTimeAsync(64);
      });
      expect(provider).not.toHaveBeenCalled();
      expect(otherProvider).not.toHaveBeenCalled();
    },
  );

  it('navigates and scrolls feedback above an existing game dialog', async () => {
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.matches('body,dialog,.MuiModal-root,[data-controller-scope]')
        ? new DOMRect(0, 0, 1280, 800)
        : new DOMRect(
            Number(this.dataset.left ?? 0),
            Number(this.dataset.top ?? 0),
            80,
            40,
          );
    });
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
    const close = vi.fn();
    function Screen() {
      const [report, setReport] = useState(false);
      return (
        <>
          <GameDialog id="background-dialog" onClose={() => {}}>
            <button onClick={() => setReport(true)}>Feedback</button>
          </GameDialog>
          {report && (
            <BugReportDialog
              screenshot={null}
              description=""
              onDescriptionChange={() => {}}
              onClose={close}
              onQueued={() => {}}
            />
          )}
        </>
      );
    }
    const view = render(
      <ControllerProvider>
        <Screen />
      </ControllerProvider>,
    );
    fireEvent.click(view.getByRole('button', { name: 'Feedback' }));
    const description = view.getByPlaceholderText('What would you like to share?');
    expect(controllerScope().contains(description)).toBe(true);
    const controls = [
      view.getByRole('combobox'),
      description,
      view.getByRole('checkbox'),
      view.getByRole('button', { name: 'Connect Discord' }),
    ];
    controls.forEach((control, index) => {
      control.dataset.left = String(index * 100);
    });
    await activate(12);
    expect(controls[0].dataset.controllerFocus).toBe('true');
    for (const control of controls.slice(1)) {
      await activate(15);
      expect(control.dataset.controllerFocus).toBe('true');
    }
    const scroller = description.closest('.MuiFormControl-root')?.parentElement?.parentElement;
    if (!(scroller instanceof HTMLElement)) throw new Error('Missing feedback scroller');
    vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1280, 300));
    Object.defineProperties(scroller, {
      scrollHeight: { value: 1000 },
      clientHeight: { value: 300 },
    });
    const scrollBy = vi.fn();
    scroller.scrollBy = scrollBy;
    axes = [0, 0, 0, 1];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    axes = [0, 0, 0, 0];
    expect(scrollBy).toHaveBeenCalled();
  });

  it('opens and selects a feedback category with a controller', async () => {
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.matches('body,dialog,.MuiModal-root,[data-controller-scope]')
        ? new DOMRect(0, 0, 1280, 800)
        : new DOMRect(
            Number(this.dataset.left ?? 0),
            Number(this.dataset.top ?? 0),
            80,
            40,
          );
    });
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
    const view = render(
      <ControllerProvider>
        <BugReportDialog
          screenshot={null}
          description=""
          onDescriptionChange={() => {}}
          onClose={() => {}}
          onQueued={() => {}}
        />
      </ControllerProvider>,
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(400);
    });
    const category = view.getByRole('combobox');
    await activate(12);
    expect(category.dataset.controllerFocus).toBe('true');
    await activate(0);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(400);
    });
    const options = view.getAllByRole('menuitem');
    const filterInput = document.querySelector<HTMLInputElement>(
      '#bugReportCategorymenuFilter',
    );
    expect(filterInput?.dataset.controllerIgnore).toBe('true');
    options.forEach((option, index) => {
      option.dataset.top = String(index * 30);
    });
    const spelling = view.getByRole('menuitem', { name: /Spelling \/ Grammar/ });
    await activate(13);
    expect(spelling.dataset.controllerFocus).toBe('true');
    await activate(0);

    expect(category.textContent).toContain('Spelling / Grammar');
  });

  it('moves between and selects analytics consent choices with a controller', async () => {
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.matches('body,.MuiModal-root,[data-controller-scope]')
        ? new DOMRect(0, 0, 1280, 800)
        : new DOMRect(Number(this.dataset.left ?? 0), Number(this.dataset.top ?? 0), 80, 40);
    });
    const consent = vi.fn();
    const view = render(
      <ControllerProvider>
        <GameDialog id="analytics-consent" onClose={() => {}} showBackdrop>
          <div data-controller-scope="analytics-consent">
            <button data-controller-default="true">No</button>
            <button onClick={consent}>Yes</button>
          </div>
        </GameDialog>
      </ControllerProvider>,
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(400);
    });
    const choices = [
      view.getByRole('button', { name: 'No' }),
      view.getByRole('button', { name: 'Yes' }),
    ];
    choices.forEach((choice, index) => {
      choice.dataset.left = String(index * 10);
    });

    await activate(15);
    expect(choices[1].dataset.controllerFocus).toBe('true');
    await activate(0);

    expect(consent).toHaveBeenCalledOnce();
  });

  it.each([
    { value: 'After', multiline: false, numeric: false },
    { value: 'First line\nSecond line', multiline: true, numeric: false },
    { value: '', multiline: false, numeric: false },
    { value: null, multiline: true, numeric: false },
    { value: '42', multiline: false, numeric: true },
  ])(
    'finishes Steam text entry ($value, multiline: $multiline) and resumes navigation',
    async ({ value, multiline, numeric }) => {
      const result = Promise.withResolvers<ControllerTextInputResult>();
      const editText = vi.fn(() => result.promise);
      window.controllerAPI = { editText };
      function Form() {
        const [text, setText] = useState(numeric ? '1' : 'Before');
        return (
          <>
            <TextField
              label="Name"
              multiline={multiline}
              type={numeric ? 'number' : 'text'}
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
            <button data-top="100">Continue</button>
            <output>{text}</output>
          </>
        );
      }
      try {
        const view = render(
          <ControllerProvider>
            <Form />
          </ControllerProvider>,
        );
        await activate(0);
        const field = view.getByLabelText('Name');
        expect(document.activeElement).toBe(field);
        expect(editText).toHaveBeenCalledWith({
          multiline,
          numeric,
          x: 0,
          y: 0,
          width: 80,
          height: 40,
        });
        if (value !== null) fireEvent.input(field, { target: { value } });
        // Steam's floating keyboard updates the field before it is dismissed.
        expect(view.getByRole('status').textContent).toBe(value ?? 'Before');
        act(() => field.blur());
        fireEvent(window, new Event('blur'));
        await act(async () => {
          result.resolve({ available: true });
        });
        fireEvent(window, new Event('focus'));
        expect(view.getByLabelText('Name')).toHaveProperty('value', value ?? 'Before');
        expect(view.getByRole('status').textContent).toBe(value ?? 'Before');
        expect(editText).toHaveBeenCalledOnce();
        await activate(13);
        expect(view.getByRole('button', { name: 'Continue' }).dataset.controllerFocus).toBe('true');
      } finally {
        delete window.controllerAPI;
      }
    },
  );

  it('updates a focused label without invalidating its focus styling again', async () => {
    const content = (label: string) => (
      <ControllerProvider>
        <button>{label}</button>
      </ControllerProvider>
    );
    const view = render(content('Attack'));
    await activate();
    const button = view.getByText('Attack');
    expect(button.dataset.controllerFocus).toBe('true');
    const mutations: MutationRecord[] = [];
    const observer = new MutationObserver((records) => mutations.push(...records));
    observer.observe(button, { attributes: true, attributeFilter: ['data-controller-focus'] });
    view.rerender(content('Continue'));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(64);
    });
    expect(button.textContent).toBe('Continue');
    expect(button.dataset.controllerFocus).toBe('true');
    expect([...mutations, ...observer.takeRecords()]).toHaveLength(0);
    observer.disconnect();
  });

  it('retains an ordinary combat control without measuring buff icons on DOM updates', async () => {
    const content = (round: number, modal = false) => (
      <ControllerProvider>
        <div role="button" tabIndex={0} data-controller-default="true">
          Auto battle
        </div>
        {Array.from({ length: 150 }, (_, index) => (
          <span key={index} data-controller-inspect={`buff-${index}`} data-unrelated>
            Buff {index}
          </span>
        ))}
        <span key={`round-${round}`}>{round}</span>
        {modal && (
          <div className="MuiModal-root">
            <button>Victory</button>
          </div>
        )}
      </ControllerProvider>
    );
    const view = render(content(0));
    await activate();
    expect(view.getByText('Auto battle').dataset.controllerFocus).toBe('true');
    const bounds = vi.mocked(HTMLElement.prototype.getBoundingClientRect);
    bounds.mockClear();
    const queries = vi.spyOn(document, 'querySelectorAll');
    for (let round = 1; round <= 6; round++) {
      queries.mockClear();
      view.rerender(content(round));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(32);
      });
      expect(queries.mock.calls.filter(([selector]) => selector === 'dialog[open]')).toHaveLength(
        0,
      );
    }
    expect(
      bounds.mock.contexts.some(
        (element) => element instanceof HTMLElement && element.hasAttribute('data-unrelated'),
      ),
    ).toBe(false);
    expect(view.getByText('Auto battle').dataset.controllerFocus).toBe('true');
    view.rerender(content(7, true));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(64);
    });
    expect(view.getByText('Victory').dataset.controllerFocus).toBe('true');
  });

  it.each(['disabled', 'hidden', 'ignored', 'filtered'] as const)(
    'rechecks retained control eligibility when it becomes %s',
    async (reason) => {
      const content = (changed: boolean) => (
        <ControllerProvider>
          <div
            data-controller-scope
            data-controller-focus-selector={
              changed && reason === 'filtered' ? '[data-fallback]' : undefined
            }
          >
            <div
              hidden={changed && reason === 'hidden'}
              data-controller-ignore={changed && reason === 'ignored' ? '' : undefined}
            >
              <button data-controller-default="true" disabled={changed && reason === 'disabled'}>
                Auto battle
              </button>
            </div>
            <button data-fallback>Other control</button>
            <span key={String(changed)} />
          </div>
        </ControllerProvider>
      );
      const view = render(content(false));
      await activate();
      expect(view.getByText('Auto battle').dataset.controllerFocus).toBe('true');
      view.rerender(content(true));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(64);
      });
      expect(view.getByText('Other control').dataset.controllerFocus).toBe('true');
      expect(view.getByText('Auto battle').hasAttribute('data-controller-focus')).toBe(false);
    },
  );

  it('consumes arrow keys mirrored from handled analog input and accepts keyboard input after the stick stops', async () => {
    function MapCursor() {
      const ref = useRef<HTMLDivElement>(null);
      useControllerActions(ref, { analog: () => true });
      return (
        <div
          ref={ref}
          role="region"
          tabIndex={0}
          data-controller-map-cursor
          data-controller-focusable
          data-controller-default="true"
          aria-label="Map cursor"
        />
      );
    }
    render(
      <ControllerProvider>
        <MapCursor />
      </ControllerProvider>,
    );
    axes = [1, -1, 0, 0];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    for (const key of ['ArrowRight', 'ArrowUp']) {
      const down = new KeyboardEvent('keydown', {
        key,
        code: key,
        bubbles: true,
        cancelable: true,
      });
      const up = new KeyboardEvent('keyup', { key, code: key, bubbles: true, cancelable: true });
      fireEvent(window, down);
      fireEvent(window, up);
      expect(down.defaultPrevented).toBe(true);
      expect(up.defaultPrevented).toBe(true);
    }
    expect(document.documentElement.dataset.controllerActive).toBe('true');
    axes = [0, 0, 0, 0];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(350);
    });
    const keyboard = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      code: 'ArrowRight',
      bubbles: true,
      cancelable: true,
    });
    fireEvent(window, keyboard);
    expect(keyboard.defaultPrevented).toBe(false);
    expect(document.documentElement.dataset.controllerActive).toBe('false');
  });
  it('pans through the focused map cursor without measuring sidebar targets and stops when a modal opens', async () => {
    const pan = vi.fn(() => true);
    function MapCursor() {
      const ref = useRef<HTMLDivElement>(null);
      const [position, setPosition] = useState(0);
      useControllerActions(ref, {
        analog: () => {
          setPosition((previous) => previous + 1);
          return pan();
        },
      });
      return (
        <div
          ref={ref}
          role="region"
          tabIndex={0}
          data-controller-map-cursor
          data-controller-focusable
          data-controller-default="true"
          aria-label="Map cursor"
          data-pan-position={position}
        />
      );
    }
    const content = (modal: boolean) => (
      <ControllerProvider>
        <MapCursor />
        {Array.from({ length: 120 }, (_, index) => (
          <button key={index} data-unrelated>{`Location ${index}`}</button>
        ))}
        {modal && (
          <div className="MuiModal-root" role="dialog">
            <button>Close location</button>
          </div>
        )}
      </ControllerProvider>
    );
    const view = render(content(false));
    await activate(10);
    axes = [0.5, 0, 0, 0];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    const bounds = vi.mocked(HTMLElement.prototype.getBoundingClientRect);
    bounds.mockClear();
    pan.mockClear();
    for (let frame = 0; frame < 6; frame++) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(16);
      });
    }
    expect(pan.mock.calls.length).toBeGreaterThan(1);
    expect(
      bounds.mock.contexts.some(
        (element) => element instanceof HTMLElement && element.hasAttribute('data-unrelated'),
      ),
    ).toBe(false);
    expect(bounds).not.toHaveBeenCalled();
    view.rerender(content(true));
    pan.mockClear();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(96);
    });
    expect(pan).not.toHaveBeenCalled();
    expect(view.getByText('Close location').dataset.controllerFocus).toBe('true');
  });
  it('reuses validated focus for analog controls outside the map and invalidates hidden ancestors', async () => {
    const analog = vi.fn(() => true);
    function Control() {
      const ref = useRef<HTMLDivElement>(null);
      useControllerActions(ref, { analog });
      return (
        <div
          ref={ref}
          tabIndex={0}
          data-controller-focusable
          data-controller-default="true"
          aria-label="Puzzle"
        />
      );
    }
    const content = (hidden: boolean) => (
      <ControllerProvider>
        <div hidden={hidden}>
          <Control />
        </div>
      </ControllerProvider>
    );
    const view = render(content(false));
    await activate(10);
    axes = [0.5, 0, 0, 0];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(80);
    });
    const bounds = vi.mocked(HTMLElement.prototype.getBoundingClientRect);
    bounds.mockClear();
    analog.mockClear();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(96);
    });
    expect(analog).toHaveBeenCalled();
    expect(bounds).not.toHaveBeenCalled();
    view.rerender(content(true));
    analog.mockClear();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(96);
    });
    expect(analog).not.toHaveBeenCalled();
  });
  it('uses explicit directional destinations and returns from a disabled button to the already focused recipe', async () => {
    function LinkedControls() {
      const ref = useRef<HTMLDivElement>(null);
      useControllerActions(ref, {
        move: (direction) =>
          ref.current?.querySelector<HTMLElement>(
            direction === 'right' ? '[data-craft]' : '[data-recipe]',
          ) ?? false,
      });
      return (
        <div ref={ref}>
          <button data-recipe>Recipe</button>
          <GameTooltip provider={() => <GameTooltipBox>Missing ingredients</GameTooltipBox>}>
            <button data-craft disabled>
              Begin craft
            </button>
          </GameTooltip>
        </div>
      );
    }
    const view = render(
      <ControllerProvider>
        <LinkedControls />
      </ControllerProvider>,
    );
    await activate(10);
    expect(view.getByText('Recipe').dataset.controllerFocus).toBe('true');
    await activate(15);
    expect(view.getByText('Begin craft').dataset.controllerFocus).toBe('true');
    expect(document.activeElement).toBe(view.getByText('Recipe'));
    await activate(14);
    expect(view.getByText('Recipe').dataset.controllerFocus).toBe('true');
    expect(view.getByText('Begin craft').dataset.controllerFocus).toBeUndefined();
  });
  it.each(
    [
      { selected: 1, removed: true, dialog: false, expected: 'Third' },
      { selected: 3, removed: true, dialog: false, expected: 'Third' },
      { selected: 1, removed: true, dialog: true, expected: 'Third' },
      { selected: 1, removed: false, dialog: true, expected: 'Second' },
    ].flatMap((example) => ['shop-stock', 'shop-cart'].map((region) => ({ ...example, region }))),
  )(
    'restores $region position after an item changes ($selected, $removed, $dialog)',
    async ({ selected, removed, dialog, expected, region }) => {
      const names = ['First', 'Second', 'Third', 'Fourth'];
      const content = (updated: boolean, showDialog: boolean) => (
        <ControllerProvider>
          <div data-controller-region={region}>
            {names
              .filter((_name, index) => !updated || !removed || index !== selected)
              .map((name, index) => (
                <button
                  key={`${name}:${updated}`}
                  data-left={index * 100}
                  data-controller-key={`shop-${name}`}
                  data-controller-position={index}
                  data-controller-default={index === 0 ? 'true' : undefined}
                >
                  {name}
                </button>
              ))}
          </div>
          <div data-controller-region={region === 'shop-stock' ? 'shop-cart' : 'shop-stock'}>
            <button data-left="500" data-controller-position="1">
              Cart item
            </button>
          </div>
          {showDialog && (
            <div className="MuiModal-root" role="dialog">
              <button>Buy quantity</button>
            </div>
          )}
        </ControllerProvider>
      );
      const settle = () => act(async () => vi.advanceTimersByTimeAsync(60));
      const view = render(content(false, false));
      await activate(10);
      for (let index = 0; index < selected; index++) await activate(15);
      expect(view.getByText(names[selected]).dataset.controllerFocus).toBe('true');
      if (dialog) {
        view.rerender(content(false, true));
        await settle();
        expect(view.getByText('Buy quantity').dataset.controllerFocus).toBe('true');
      }
      view.rerender(content(true, false));
      await settle();
      expect(view.getByText(expected).dataset.controllerFocus).toBe('true');
      expect(view.getByText('First').dataset.controllerFocus).toBeUndefined();
      expect(view.getByText('Cart item').dataset.controllerFocus).toBeUndefined();
    },
  );
  it('keeps focus on the same loadout slot when removing its action leaves it empty', async () => {
    const content = (removed: boolean) => (
      <ControllerProvider>
        <div data-controller-region="crafting-loadout" data-controller-grid>
          <button data-controller-default="true" data-controller-key="first">
            First action
          </button>
          {removed ? (
            <div
              data-controller-focusable
              data-left="100"
              data-controller-key="slot:1"
              data-controller-slot="slot:1"
              tabIndex={-1}
            >
              Empty slot
            </div>
          ) : (
            <button data-left="100" data-controller-key="second" data-controller-slot="slot:1">
              Second action
            </button>
          )}
        </div>
      </ControllerProvider>
    );
    const view = render(content(false));
    await activate(10);
    await activate(15);
    expect(view.getByText('Second action').dataset.controllerFocus).toBe('true');
    view.rerender(content(true));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    expect(view.getByText('Empty slot').dataset.controllerFocus).toBe('true');
    expect(view.getByText('First action').dataset.controllerFocus).toBeUndefined();
  });
  it('follows a reordered action before falling back to its previous slot', async () => {
    const content = (reordered: boolean) => (
      <ControllerProvider>
        <div data-controller-region="crafting-loadout" data-controller-grid>
          {[0, 1].map((slot) => {
            const name = (slot === 0) !== reordered ? 'First' : 'Second';
            return (
              <button
                key={slot}
                data-left={slot * 100}
                data-controller-default={slot === 0 ? 'true' : undefined}
                data-controller-key={name}
                data-controller-slot={`slot:${slot}`}
              >
                {name}
              </button>
            );
          })}
        </div>
      </ControllerProvider>
    );
    const view = render(content(false));
    await activate(10);
    expect(view.getByText('First').dataset.controllerFocus).toBe('true');
    view.rerender(content(true));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    expect(view.getByText('First').dataset.controllerFocus).toBe('true');
    expect(view.getByText('Second').dataset.controllerFocus).toBeUndefined();
  });
  it('uses a default action that loads after the screen shell', async () => {
    const content = (loaded: boolean) => (
      <ControllerProvider>
        <button>Fallback</button>
        {loaded && <button data-controller-default="true">Choose item</button>}
      </ControllerProvider>
    );
    const view = render(content(false));
    await activate(10);
    expect(view.getByText('Fallback').dataset.controllerFocus).toBe('true');
    view.rerender(content(true));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    expect(view.getByText('Choose item').dataset.controllerFocus).toBe('true');
  });
  it('does not replace a deliberate selection when a later default arrives', async () => {
    const content = (loaded: boolean) => (
      <ControllerProvider>
        <button>Fallback</button>
        <button data-left="100">Second</button>
        {loaded && (
          <button data-left="200" data-controller-default="true">
            Choose item
          </button>
        )}
      </ControllerProvider>
    );
    const view = render(content(false));
    await activate(10);
    await activate(15);
    expect(view.getByText('Second').dataset.controllerFocus).toBe('true');
    view.rerender(content(true));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    expect(view.getByText('Second').dataset.controllerFocus).toBe('true');
  });
  it('does not focus a player HUD tooltip when browser focus returns to its control', async () => {
    const view = render(
      <ControllerProvider>
        <div data-controller-ignore>
          <GameTooltip provider={() => <GameTooltipBox>Character details</GameTooltipBox>}>
            <button>Character</button>
          </GameTooltip>
        </div>
        <button>Building</button>
      </ControllerProvider>,
    );
    await activate();
    expect(view.getByText('Building').dataset.controllerFocus).toBe('true');
    act(() => view.getByText('Character').focus());
    expect(view.getByText('Character').dataset.controllerFocus).toBeUndefined();
    expect(view.getByText('Building').dataset.controllerFocus).toBe('true');
  });
  it('removes controller focus on keyboard input and restores it on the next gamepad press', async () => {
    const view = renderButtons();
    await activate();
    expect(view.getByText('First').dataset.controllerFocus).toBe('true');
    fireEvent.keyDown(window, { key: 'Shift' });
    expect(document.documentElement.dataset.controllerActive).toBe('false');
    expect(view.container.querySelector('[data-controller-focus]')).toBeNull();
    await activate();
    expect(document.documentElement.dataset.controllerActive).toBe('true');
    expect(view.getByText('First').dataset.controllerFocus).toBe('true');
  });

  it('keeps controller mode for a mirrored gamepad key without moving twice', async () => {
    const view = renderButtons();
    await activate();
    expect(fireEvent.keyDown(window, { key: 'ArrowUp' })).toBe(false);
    expect(document.documentElement.dataset.controllerActive).toBe('true');
    expect(view.getByText('First').dataset.controllerFocus).toBe('true');
    expect(fireEvent.keyUp(window, { key: 'ArrowUp' })).toBe(false);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(350);
    });
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(document.documentElement.dataset.controllerActive).toBe('false');
    expect(view.container.querySelector('[data-controller-focus]')).toBeNull();
  });

  it('removes controller focus when the mouse moves', async () => {
    const view = renderButtons();
    await activate();
    fireEvent.pointerMove(window);
    expect(document.documentElement.dataset.controllerActive).toBe('false');
    expect(view.container.querySelector('[data-controller-focus]')).toBeNull();
  });

  it('keeps mouse mode when a nonstandard device reports throttle on an auxiliary axis', async () => {
    renderButtons();
    gamepadMapping = '';
    axes = [0, 0, 0, 1];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(document.documentElement.dataset.controllerActive).toBe('false');
  });

  it('closes inspection with the keyboard without restoring controller focus', async () => {
    const view = render(
      <ControllerProvider>
        <GameTooltip provider={() => <GameTooltipBox>Details</GameTooltipBox>}>
          <button>Details</button>
        </GameTooltip>
      </ControllerProvider>,
    );
    await activate();
    pressed = [3];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    pressed = [];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    expect(view.getByRole('dialog', { name: 'Details' })).toBeDefined();
    fireEvent.keyDown(window, { key: 'Shift' });
    expect(document.documentElement.dataset.controllerActive).toBe('false');
    fireEvent.keyDown(window, { key: 'Escape' });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    expect(view.queryByRole('dialog')).toBeNull();
    expect(document.documentElement.dataset.controllerActive).toBe('false');
    expect(document.querySelector('[data-controller-focus]')).toBeNull();
  });

  it('opens full settings inside the active save providers and activates save and exit', async () => {
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.matches('button,input')
        ? new DOMRect(0, Number(this.dataset.top ?? 0), 80, 40)
        : new DOMRect(0, 0, 1280, 800);
    });
    const store = configureStore({
      reducer: () => ({
        player: {
          player: { socialStats: { age: 20 }, realm: 'mundane', realmProgress: 'early' },
        },
        calendar: { month: 6 },
        tutorial: { currentTutorial: undefined },
      }),
    });
    const doSave = vi.fn();
    const clearSave = vi.fn(async () => {});
    const addDesignEvent = vi.fn();
    const previousHasRedux = window.hasRedux;
    window.hasRedux = true;
    try {
      const view = render(
        <ControllerProvider>
          <AnalyticsContext.Provider
            value={{
              analyticsConsent: false,
              setAnalyticsConsent: vi.fn(),
              addErrorEvent: vi.fn(),
              addDesignEvent,
              addProgressionEvent: vi.fn(),
              addDeathEvent: vi.fn(),
              trackScreenView: vi.fn(),
              trackScreenTime: vi.fn(),
            }}
          >
            <ClearSaveContext.Provider value={{ clearSave }}>
              <Provider store={store}>
                <SaveBackupContext.Provider value={{ doSave }}>
                  <ControllerSettingsDialog />
                </SaveBackupContext.Provider>
              </Provider>
            </ClearSaveContext.Provider>
          </AnalyticsContext.Provider>
        </ControllerProvider>,
      );
      await activate(9);
      fireEvent.click(view.getByRole('button', { name: 'Settings' }));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(400);
      });
      // Let the newly mounted settings dialog finish its transition too.
      await act(async () => {
        await vi.advanceTimersByTimeAsync(400);
      });
      expect(view.getByText('Manual Save')).toBeDefined();
      fireEvent.change(view.getByPlaceholderText('Save name (optional)'), {
        target: { value: 'controller-backup' },
      });
      const save = view.getByRole('button', { name: 'Save Now' });
      const exit = view.getByRole('button', { name: 'Back to Main Menu' });
      save.dataset.top = '100';
      exit.dataset.top = '200';
      act(() => save.focus());
      await activate(0);
      expect(doSave).toHaveBeenCalledWith('controller-backup.json');
      await activate(13);
      expect(exit.dataset.controllerFocus).toBe('true');
      await act(async () => {
        await vi.advanceTimersByTimeAsync(300);
      });
      await activate(0);
      expect(clearSave).toHaveBeenCalledOnce();
      expect(addDesignEvent).toHaveBeenCalledWith(['exit_game'], {
        age: 20.5,
        realm: 'mundane early',
      });
    } finally {
      window.hasRedux = previousHasRedux;
    }
  });
});

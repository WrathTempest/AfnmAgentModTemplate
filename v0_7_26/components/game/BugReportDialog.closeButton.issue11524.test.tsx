// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { ToastContext } from './toastContext';
import { BugReportDialog } from './BugReportDialog';
import { BugReportProvider } from '../contexts/bugReport/BugReportProvider';
import KeybindingProvider from '../hooks/keybinding/KeybindingProvider';
import { useKeybinding } from '../hooks/keybinding/useKeybinding';

const showToast = vi.fn();

vi.mock('./useToast', () => ({
  useToast: () => ({ showToast }),
}));

vi.mock('../audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../hooks/analytics/AnalyticsService', () => ({
  getAnalyticsService: () => null,
}));

vi.mock('./ScreenshotAnnotator', () => ({
  ScreenshotAnnotator: () => <div data-testid="annotator-stub" />,
  ScreenshotAnnotatorHandle: class {},
}));

vi.mock('../contexts/bugReport/usePendingBugReportUploads', () => ({
  usePendingBugReportUploads: () => ({ status: 'idle', kick: () => {} }),
}));

const BackgroundEscape = ({ onEscape }: { onEscape: () => void }) => {
  useKeybinding(0, { Escape: onEscape });
  return null;
};

if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal = function noop() {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function noop() {
    this.removeAttribute('open');
  };
}

beforeEach(() => {
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [] });
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get: () => 1024,
  });
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    get: () => 768,
  });
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  showToast.mockReset();
});

describe('BugReportDialog Discord credit', () => {
  const connected = { authorized: true, needsLogin: false, username: 'Marethyu' };

  function renderReporter() {
    return render(
      <ToastContext.Provider value={{ showToast }}>
        <BugReportDialog
          screenshot={null}
          description=""
          onDescriptionChange={() => {}}
          onClose={vi.fn()}
          onQueued={vi.fn()}
        />
      </ToastContext.Provider>,
    );
  }

  it('shows the connected name without a button even when a build role is missing', async () => {
    vi.stubGlobal('discordAPI', {
      checkAuth: async () => ({ ...connected, authorized: false, needsLogin: true }),
    });
    const { findByText, queryByText } = renderReporter();
    await findByText(/Connected as Marethyu/);
    expect(queryByText(/^(Re)?Connect Discord$/i)).toBeNull();
  });

  it('offers a first connection when no Discord account is stored', async () => {
    vi.stubGlobal('discordAPI', {
      checkAuth: async () => ({ authorized: true, needsLogin: false }),
    });
    const { findByText, queryByText } = renderReporter();
    await findByText('Connect Discord');
    expect(queryByText('Reconnect Discord')).toBeNull();
  });

  it('offers reconnection after a failed refresh until login succeeds', async () => {
    vi.stubGlobal('discordAPI', {
      checkAuth: async () => ({ authorized: true, needsLogin: false, refreshFailed: true }),
      startAuth: async () => connected,
    });
    const { findByText, queryByText } = renderReporter();
    fireEvent.click(await findByText('Reconnect Discord'));
    await findByText(/Connected as Marethyu/);
    expect(queryByText(/^(Re)?Connect Discord$/i)).toBeNull();
  });
});

describe('BugReportDialog close button (issue #11524)', () => {
  it('keeps wheel input in the reporter from reaching background handlers', async () => {
    render(
      <ToastContext.Provider value={{ showToast }}>
        <BugReportDialog
          screenshot={null}
          description=""
          onDescriptionChange={() => {}}
          onClose={vi.fn()}
          onQueued={vi.fn()}
        />
      </ToastContext.Provider>,
    );

    const description = await waitFor(() => {
      const field = document.querySelector('textarea');
      if (!field) throw new Error('Bug report description field did not render');
      return field;
    });
    const backgroundWheelHandler = vi.fn();
    window.addEventListener('wheel', backgroundWheelHandler);

    const reporterWheel = new WheelEvent('wheel', {
      bubbles: true,
      cancelable: true,
      deltaY: 100,
    });
    description.dispatchEvent(reporterWheel);

    expect(backgroundWheelHandler).not.toHaveBeenCalled();
    expect(reporterWheel.defaultPrevented).toBe(false);

    window.removeEventListener('wheel', backgroundWheelHandler);

    const backgroundWheel = new WheelEvent('wheel', {
      bubbles: true,
      cancelable: true,
      deltaY: 100,
    });
    document.body.dispatchEvent(backgroundWheel);
    expect(backgroundWheel.defaultPrevented).toBe(true);
  });

  it('closes the dialog when the top-right X button is clicked', async () => {
    const onClose = vi.fn();

    render(
      <ToastContext.Provider value={{ showToast }}>
        <BugReportDialog
          screenshot={null}
          description=""
          onDescriptionChange={() => {}}
          onClose={onClose}
          onQueued={vi.fn()}
        />
      </ToastContext.Provider>,
    );

    const closeButtons = await act(async () => {
      await Promise.resolve();
      return document.querySelectorAll('button[aria-label="Close"]');
    });

    expect(closeButtons.length).toBeGreaterThan(0);

    const xButton = closeButtons[0] as HTMLButtonElement;
    fireEvent.click(xButton);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('preserves a draft after backdrop and close-button dismissal', async () => {
    const { getByRole, queryByRole } = render(
      <ToastContext.Provider value={{ showToast }}>
        <KeybindingProvider>
          <BugReportProvider />
        </KeybindingProvider>
      </ToastContext.Provider>,
    );

    fireEvent.click(getByRole('button', { name: 'Send feedback' }));
    const description = await waitFor(() => {
      const field = document.querySelector('textarea');
      if (!field) throw new Error('Bug report description field did not render');
      return field;
    });
    fireEvent.change(description, { target: { value: 'A draft that should survive closing.' } });

    const dialogOutside = await waitFor(() => {
      const element = document.querySelector('.MuiDialog-container');
      if (!(element instanceof HTMLElement))
        throw new Error('Bug report outside area did not render');
      return element;
    });
    fireEvent.mouseDown(dialogOutside);
    fireEvent.mouseUp(dialogOutside);
    fireEvent.click(dialogOutside);
    await waitFor(() => expect(queryByRole('textbox')).toBeNull());

    fireEvent.click(getByRole('button', { name: 'Send feedback' }));
    const reopenedDescription = await waitFor(() => {
      const field = document.querySelector<HTMLTextAreaElement>('textarea');
      if (!field) throw new Error('Bug report description field did not render after reopening');
      return field;
    });
    expect(reopenedDescription.value).toBe('A draft that should survive closing.');

    fireEvent.click(getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(queryByRole('textbox')).toBeNull());
    fireEvent.click(getByRole('button', { name: 'Send feedback' }));
    const reopenedAfterClose = await waitFor(() => {
      const field = document.querySelector<HTMLTextAreaElement>('textarea');
      if (!field) throw new Error('Bug report description field did not render after reopening');
      return field;
    });
    expect(reopenedAfterClose.value).toBe('A draft that should survive closing.');
  });

  it.each(['description', 'close button'])(
    'fully closes with one Escape from the %s and reopens',
    async (focus) => {
      const backgroundEscape = vi.fn();
      const { getByRole, queryByRole } = render(
        <ToastContext.Provider value={{ showToast }}>
          <KeybindingProvider>
            <BackgroundEscape onEscape={backgroundEscape} />
            <BugReportProvider />
          </KeybindingProvider>
        </ToastContext.Provider>,
      );

      fireEvent.click(getByRole('button', { name: 'Send feedback' }));
      await waitFor(() => expect(getByRole('textbox')).toBeDefined());
      expect(document.querySelector('.bug-report-top-layer')?.getAttribute('closedby')).toBe(
        'none',
      );

      const target =
        focus === 'description' ? getByRole('textbox') : getByRole('button', { name: 'Close' });
      target.focus();
      fireEvent.keyDown(target, { key: 'Escape', code: 'Escape' });
      fireEvent.keyUp(target, { key: 'Escape', code: 'Escape' });

      await waitFor(() => expect(queryByRole('textbox')).toBeNull());
      expect(document.querySelector('.bug-report-top-layer')).toBeNull();
      expect(backgroundEscape).not.toHaveBeenCalled();

      fireEvent.click(getByRole('button', { name: 'Send feedback' }));
      await waitFor(() => expect(getByRole('textbox')).toBeDefined());
      expect(document.querySelector<HTMLDialogElement>('.bug-report-top-layer')?.open).toBe(true);
    },
  );
});

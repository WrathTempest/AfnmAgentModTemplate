// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, waitFor } from '@testing-library/react';
import type { BugReportQueueRequest } from '../../../types/electron';
import { SaveLoadFailureDialog } from './SaveLoadFailureDialog';

const showToast = vi.fn();

vi.mock('../../game/GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('../../mui/GameButton', () => ({
  GameButton: ({
    children,
    fancyBorder: _fancyBorder,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement> & { fancyBorder?: boolean }) => (
    <button {...props}>{children}</button>
  ),
}));

vi.mock('../../game/useToast', () => ({
  useToast: () => ({ showToast }),
}));

vi.mock('../../hooks/analytics/AnalyticsService', () => ({
  getAnalyticsService: () => null,
}));

const failure = {
  saveName: 'broken-save',
  error: new Error('Failed while parsing the save file: unexpected token'),
  saveData: '{broken',
};

afterEach(() => {
  showToast.mockReset();
  delete window.bugReportAPI;
});

describe('SaveLoadFailureDialog', () => {
  it('queues the failure reason and raw save when Report is pressed', async () => {
    const queueReport = vi.fn(async (_request: BugReportQueueRequest) => ({ id: 'report-1' }));
    Object.defineProperty(window, 'bugReportAPI', {
      configurable: true,
      value: {
        captureScreenshot: vi.fn(async () => null),
        queueReport,
      },
    });
    const onClose = vi.fn();
    const onQueued = vi.fn();

    const view = render(
      <SaveLoadFailureDialog failure={failure} onClose={onClose} onQueued={onQueued} />,
    );
    fireEvent.click(view.getByRole('button', { name: 'Report' }));

    await waitFor(() => expect(queueReport).toHaveBeenCalledOnce());
    const request = queueReport.mock.calls[0]?.[0];
    expect(request?.stateJson).toBe('{broken');
    expect(request?.meta.description).toContain('unexpected token');
    expect(onQueued).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });
});

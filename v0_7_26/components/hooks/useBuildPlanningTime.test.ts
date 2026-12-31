// @vitest-environment jsdom
import { renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { addMetric, startMetricClock } from '../../util/playerMetrics';
import { useBuildPlanningTime } from './useBuildPlanningTime';

vi.mock('../../util/playerMetrics', () => ({ addMetric: vi.fn(), startMetricClock: vi.fn() }));

it('accounts for overlapping planning panels once and resumes the stance editor underneath', () => {
  let now = 0;
  vi.mocked(startMetricClock).mockImplementation((record) => {
    const entered = now;
    return () => record(now - entered, now);
  });
  const editor = renderHook(() => useBuildPlanningTime('stances'));
  now = 100;
  const secondPanel = renderHook(() => useBuildPlanningTime('techniques'));
  now = 800;
  secondPanel.unmount();
  now = 1200;
  editor.unmount();
  expect(vi.mocked(addMetric).mock.calls).toEqual([
    ['theorycraftingMs', 100, 100],
    ['stanceMenuMs', 100, 100],
    ['theorycraftingMs', 700, 800],
    ['theorycraftingMs', 400, 1200],
    ['stanceMenuMs', 400, 1200],
  ]);
});

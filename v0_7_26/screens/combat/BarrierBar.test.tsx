// @vitest-environment jsdom
import React, { Profiler } from 'react';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { MotionValue } from 'motion/react';
import { BarrierBar } from './BarrierBar';

interface Driver {
  value: MotionValue<number>;
  target: number;
  stopped: boolean;
}
const { drivers } = vi.hoisted(() => {
  const drivers: Driver[] = [];
  return { drivers };
});
vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('motion/react')>();
  return {
    ...actual,
    animate: (value: MotionValue<number>, target: number) => {
      const driver = { value, target, stopped: false };
      drivers.push(driver);
      return {
        stop: () => {
          driver.stopped = true;
        },
      };
    },
  };
});
beforeEach(() => {
  drivers.length = 0;
});
afterEach(cleanup);

const fills = (container: HTMLElement) =>
  [...container.children].filter(
    (element): element is HTMLElement =>
      element instanceof HTMLElement && Boolean(element.style.border),
  );
const visiblePercent = (element: HTMLElement) => {
  const scale = /scaleX\(([^)]+)\)/.exec(element.style.transform);
  return parseFloat(element.style.width) * (scale ? Number(scale[1]) : 1);
};

it.each([0.25, 1, 2, 2.25])('shows the correct settled tier and fill for ratio %s', (ratio) => {
  const { container } = render(<BarrierBar ratio={ratio} left />);
  const bars = fills(container);
  const tier = Math.max(0, Math.ceil(ratio) - 1);
  expect(bars).toHaveLength(tier ? 2 : 1);
  expect(visiblePercent(bars[bars.length - 1])).toBeCloseTo((ratio - tier) * 100);
  expect(bars[bars.length - 1].style.filter).toContain(`hue-rotate(${tier * 10}deg)`);
  expect(bars[bars.length - 1].style.transformOrigin).toBe('left center');
});

it('updates animation frames without rerendering React within a tier', async () => {
  const commits = vi.fn();
  const { container } = render(
    <Profiler id="bar" onRender={commits}>
      <BarrierBar ratio={0.2} left />
    </Profiler>,
  );
  commits.mockClear();
  act(() => {
    drivers[0].value.set(0.1);
  });
  await waitFor(() => expect(visiblePercent(fills(container)[0])).toBeCloseTo(10));
  act(() => {
    drivers[0].value.set(0.18);
  });
  await waitFor(() => expect(visiblePercent(fills(container)[0])).toBeCloseTo(18));
  expect(commits).not.toHaveBeenCalled();
});

it('wraps and drains smoothly from the right, including interrupted drains to zero', async () => {
  const { container, rerender, unmount } = render(<BarrierBar ratio={0.8} left={false} />);
  const fast = drivers[0].value;
  rerender(<BarrierBar ratio={1.4} left={false} />);
  expect(drivers[0].stopped).toBe(true);
  expect(drivers[1].stopped).toBe(true);
  act(() => {
    fast.set(1.2);
  });
  await waitFor(() => expect(fills(container)).toHaveLength(2));
  await waitFor(() => expect(visiblePercent(fills(container)[1])).toBeCloseTo(20));
  expect(visiblePercent(fills(container)[0])).toBeCloseTo(100);
  expect(fills(container)[1].style.transformOrigin).toBe('right center');
  act(() => {
    fast.set(1);
  });
  await waitFor(() => expect(fills(container)).toHaveLength(1));
  expect(visiblePercent(fills(container)[0])).toBeCloseTo(100);
  rerender(<BarrierBar ratio={0} left={false} />);
  act(() => {
    fast.set(0.3);
  });
  await waitFor(() => expect(visiblePercent(fills(container)[0])).toBeCloseTo(30));
  act(() => {
    fast.set(0);
  });
  await waitFor(() => expect(visiblePercent(fills(container)[0])).toBe(0));
  expect(fills(container)[0].style.transform).not.toMatch(/NaN|Infinity/);
  unmount();
  expect(drivers.every((driver) => driver.stopped)).toBe(true);
});

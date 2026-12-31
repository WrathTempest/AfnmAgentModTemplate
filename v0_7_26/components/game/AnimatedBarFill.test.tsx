// @vitest-environment jsdom
import { Profiler } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnimatedBarFill } from './AnimatedBarFill';

interface MockAnimation {
  progress: number;
  cancel: ReturnType<typeof vi.fn>;
  finish?: () => void;
}
const animations: MockAnimation[] = [];
const animate = vi.fn(() => {
  const state: MockAnimation = { progress: 0, cancel: vi.fn() };
  animations.push(state);
  return {
    effect: { getComputedTiming: () => ({ progress: state.progress }) },
    cancel: state.cancel,
    set onfinish(value: () => void) {
      state.finish = value;
    },
  };
});

beforeEach(() => {
  animations.length = 0;
  animate.mockClear();
  Object.defineProperty(HTMLElement.prototype, 'animate', { configurable: true, value: animate });
});
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(HTMLElement.prototype, 'animate');
});

describe('composited bar animation', () => {
  it('releases completed effects and compositor layers before the next update', () => {
    const { rerender } = render(<AnimatedBarFill data-testid="fill" percentage={80} />);
    rerender(<AnimatedBarFill data-testid="fill" percentage={40} />);
    expect(screen.getByTestId('fill').style.willChange).toBe('transform');
    animations[0].finish?.();
    expect(animations[0].cancel).toHaveBeenCalledOnce();
    expect(screen.getByTestId('fill').style.willChange).toBe('');
    expect(screen.getByTestId('fill').style.transform).toBe('scaleX(1)');
    rerender(<AnimatedBarFill data-testid="fill" percentage={20} />);
    expect(animate).toHaveBeenLastCalledWith(
      [{ transform: 'scaleX(2)' }, { transform: 'scaleX(1)' }],
      expect.anything(),
    );
  });
  it('animates only transforms, leaving width and React unchanged during playback', () => {
    const commit = vi.fn();
    const view = (percentage: number) => (
      <Profiler id="fill" onRender={commit}>
        <AnimatedBarFill data-testid="fill" percentage={percentage} />
      </Profiler>
    );
    const { rerender } = render(view(80));
    expect(animate).not.toHaveBeenCalled();
    rerender(view(40));
    expect(animate).toHaveBeenLastCalledWith(
      [{ transform: 'scaleX(2)' }, { transform: 'scaleX(1)' }],
      { duration: 300, easing: 'ease-out', fill: 'both' },
    );
    const commits = commit.mock.calls.length;
    for (const progress of [0.2, 0.5, 1]) {
      animations[0].progress = progress;
      expect(screen.getByTestId('fill').style.width).toBe('40%');
    }
    expect(commit).toHaveBeenCalledTimes(commits);
  });

  it('retargets from the current eased fill without reading layout', () => {
    const bounds = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect');
    const { rerender } = render(<AnimatedBarFill percentage={80} />);
    rerender(<AnimatedBarFill percentage={40} />);
    animations[0].progress = 0.25;
    rerender(<AnimatedBarFill percentage={20} />);
    expect(animate).toHaveBeenLastCalledWith(
      [{ transform: 'scaleX(3.5)' }, { transform: 'scaleX(1)' }],
      expect.objectContaining({ duration: 300 }),
    );
    expect(animations[0].cancel).toHaveBeenCalledOnce();
    expect(bounds).not.toHaveBeenCalled();
    bounds.mockRestore();
  });

  it('drains to zero and fills from zero without division by zero', () => {
    const { rerender } = render(<AnimatedBarFill data-testid="fill" percentage={80} />);
    rerender(<AnimatedBarFill data-testid="fill" percentage={0} />);
    expect(animate).toHaveBeenLastCalledWith(
      [{ transform: 'scaleX(0.8)' }, { transform: 'scaleX(0)' }],
      expect.anything(),
    );
    expect(screen.getByTestId('fill').style.transform).toBe('scaleX(0)');
    animations[0].progress = 1;
    rerender(<AnimatedBarFill data-testid="fill" percentage={40} />);
    expect(animate).toHaveBeenLastCalledWith(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      expect.anything(),
    );
  });

  it('preserves oversized temporary health, mirror origins and afterimage timing', () => {
    const { rerender, unmount } = render(
      <AnimatedBarFill
        data-testid="fill"
        percentage={150}
        left={false}
        duration={1500}
        easing="ease-in-out"
      />,
    );
    expect(screen.getByTestId('fill').style.width).toBe('150%');
    expect(screen.getByTestId('fill').style.transformOrigin).toBe('right center');
    rerender(
      <AnimatedBarFill percentage={200} left={false} duration={1500} easing="ease-in-out" />,
    );
    expect(animate).toHaveBeenLastCalledWith(
      [{ transform: 'scaleX(0.75)' }, { transform: 'scaleX(1)' }],
      { duration: 1500, easing: 'ease-in-out', fill: 'both' },
    );
    unmount();
    expect(animations[0].cancel).toHaveBeenCalledOnce();
  });
});

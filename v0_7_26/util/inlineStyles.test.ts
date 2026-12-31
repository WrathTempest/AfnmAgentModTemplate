// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { inlineKeyframeAnimation } from './inlineKeyframeAnimation';
import { inlineCssLength, inlineDimension } from './inlineStyles';

it('preserves MUI numeric sizing and CSS units', () => {
  expect(inlineDimension(0)).toBe(0);
  expect(inlineDimension(0.5)).toBe('50%');
  expect(inlineDimension(1)).toBe('100%');
  expect(inlineDimension(24)).toBe(24);
  expect(inlineDimension('70vw')).toBe('70vw');
  expect(inlineDimension(undefined)).toBeUndefined();
  expect(inlineCssLength(24)).toBe('24px');
  expect(inlineCssLength(undefined)).toBeUndefined();
});

it('sorts variable offsets, preserves segment easing, and cancels on ref cleanup', () => {
  const cancel = vi.fn();
  const animate = vi.fn(() => ({ cancel }));
  const element = document.createElement('div');
  Object.defineProperty(element, 'animate', { value: animate });
  const ref = inlineKeyframeAnimation(
    {
      '100%': { transform: 'translateX(100px)' },
      '0%, 20%': {
        transform: 'translateX(0)',
        animationTimingFunction: 'ease-out',
      },
      '51.412%': { transform: 'translateX(51px)' },
    },
    { duration: 2000, delay: -500, iterations: Infinity },
  );
  const dispose = ref(element);
  expect(animate).toHaveBeenCalledWith(
    [
      { transform: 'translateX(0)', easing: 'ease-out', offset: 0 },
      { transform: 'translateX(0)', easing: 'ease-out', offset: 0.2 },
      { transform: 'translateX(51px)', offset: 0.51412 },
      { transform: 'translateX(100px)', offset: 1 },
    ],
    { duration: 2000, delay: -500, iterations: Infinity },
  );
  dispose?.();
  expect(cancel).toHaveBeenCalledOnce();
  expect(ref(null)).toBeUndefined();
});

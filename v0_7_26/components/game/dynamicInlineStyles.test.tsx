// @vitest-environment jsdom
import React from 'react';
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { HealthBar } from './HealthBar';
import { QiBar } from './QiBar';
import Dust from '../effects/Dust';
import { ActionBarButton } from '../../screens/combat/ActionBarButton';

vi.mock('../audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
import { PhaseBarFill, ShatterBurst } from '../../screens/combat/phaseBar';

vi.mock('../../util/translation', () => ({
  t: (text: string) => text,
  getGlobalLanguage: () => 'en',
}));

vi.mock('prando', async () => {
  const { default: Prando } = await vi.importActual<typeof import('prando')>('prando');
  return {
    default: class extends Prando {
      constructor() {
        super(14);
      }
    },
  };
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it.each([
  [HealthBar, true],
  [QiBar, false],
] as const)('updates bar fills without adding Emotion rules', (Bar, usesAnimatedFill) => {
  const cache = createCache({ key: 'bar-regression' });
  const view = (value: number) => (
    <CacheProvider value={cache}>
      <Bar currentHp={value} maxHp={60935} currentQi={value} maxQi={60935} />
    </CacheProvider>
  );
  const { container, rerender } = render(view(31328));
  const fill = container.querySelector<HTMLElement>('[style*="51.412"]');
  expect(fill).not.toBeNull();
  const className = fill?.className;
  const rules = Object.keys(cache.inserted);
  for (const value of [0, 1, 20000, 60935]) {
    rerender(view(value));
    const percentage = (value / 60935) * 100;
    if (usesAnimatedFill) {
      const basis = percentage || 100;
      expect(Number.parseFloat(fill?.style.width ?? '')).toBeCloseTo(basis, 3);
      expect(fill?.style.transform).toBe(`scaleX(${percentage / basis})`);
    } else {
      expect(Number.parseFloat(fill?.style.width ?? '')).toBeCloseTo(percentage, 3);
      expect(fill?.style.transform).toBe('');
    }
    expect(fill?.className).toBe(className);
    expect(Object.keys(cache.inserted)).toEqual(rules);
  }
});

it('shares dust rules across particles and resizes while updating their paths inline', () => {
  const cache = createCache({ key: 'dust-regression' });
  const { container } = render(
    <CacheProvider value={cache}>
      <Dust />
    </CacheProvider>,
  );
  const particles = Array.from(container.querySelectorAll<HTMLElement>('[style]'));
  expect(particles).toHaveLength(60);
  expect(new Set(particles.map((particle) => particle.className)).size).toBe(1);
  const rules = Object.keys(cache.inserted);
  const oldStyle = particles[30].getAttribute('style');
  for (const width of [800, 1400, 1920]) {
    vi.stubGlobal('innerWidth', width);
    act(() => window.dispatchEvent(new Event('resize')));
    expect(Object.keys(cache.inserted)).toEqual(rules);
  }
  expect(container.querySelectorAll('[style]')[30].getAttribute('style')).not.toBe(oldStyle);
});

it('updates combat phase colours, fill, and shatter speed without adding rules', () => {
  const cache = createCache({ key: 'phase-regression' });
  const view = (fillPct: number, hue: number, speedMult: number) => (
    <CacheProvider value={cache}>
      <PhaseBarFill fillPct={fillPct} hue={hue} left={false} showAfterimage />
      <ShatterBurst hue={hue} speedMult={speedMult}>
        <span />
      </ShatterBurst>
    </CacheProvider>
  );
  const { container, rerender } = render(view(51.41216049889227, 0, 1));
  const rules = Object.keys(cache.inserted);
  const initialStyles = Array.from(container.querySelectorAll('[style]')).map((el) =>
    el.getAttribute('style'),
  );
  for (const value of [1, 17, 73, 100]) {
    rerender(view(value, value * 1.234, value / 100 + 0.1));
    expect(Object.keys(cache.inserted)).toEqual(rules);
    expect(container.querySelectorAll('[style*="width: ' + value + '%"]')).toHaveLength(2);
  }
  expect(
    Array.from(container.querySelectorAll('[style]')).map((el) => el.getAttribute('style')),
  ).not.toEqual(initialStyles);
});

it('keeps conditional button hover rules stable while its state changes', () => {
  const view = (disabled: boolean, size: number) => (
    <ActionBarButton disabled={disabled} size={size}>
      Action
    </ActionBarButton>
  );
  const { container, rerender } = render(view(false, 52));
  const button = container.firstElementChild;
  const className = button?.className;
  expect(button?.getAttribute('data-afnm-actionbarbutton-style-1-0')).toBe('false');
  rerender(view(true, 64));
  expect(button?.className).toBe(className);
  expect(button?.getAttribute('data-afnm-actionbarbutton-style-1-0')).toBe('true');
  expect(button?.getAttribute('style')).toContain('width: 64px');
});

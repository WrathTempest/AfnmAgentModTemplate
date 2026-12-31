// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import ImpactEffect from './ImpactEffect';

describe('ImpactEffect (issue #10785)', () => {
  afterEach(() => {
    cleanup();
  });

  it('aligns the impact-star animation start with the visibility window', () => {
    const target = new DOMRect(100, 100, 100, 100);
    const duration = 50;
    const getSafeDuration = vi.fn(() => duration);

    const { container } = render(
      <ImpactEffect
        target={target}
        showImpact
        color="white"
        vfxQuality="high"
        getSafeDuration={getSafeDuration}
      />,
    );

    const star = container.querySelector('svg')?.parentElement;
    expect(star).not.toBeNull();
    if (!star) return;

    const computed = window.getComputedStyle(star);
    const durationMs = computed.animationDuration.endsWith('ms')
      ? Number.parseFloat(computed.animationDuration)
      : Number.parseFloat(computed.animationDuration) * 1000;
    const delayMs = computed.animationDelay.endsWith('ms')
      ? Number.parseFloat(computed.animationDelay)
      : Number.parseFloat(computed.animationDelay) * 1000;
    expect(durationMs).toBe(duration);
    expect(delayMs).toBe(duration);

    expect(getSafeDuration).toHaveBeenCalledWith(150);
    expect(getSafeDuration).toHaveBeenCalledWith(100);
  });
});

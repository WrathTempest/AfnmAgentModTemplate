// @vitest-environment jsdom
import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { TitleShimmer } from './TitleShimmer';

afterEach(() => {
  cleanup();
});

describe('TitleShimmer', () => {
  it('renders the masked sweep', () => {
    const { container } = render(<TitleShimmer image="/title.png" />);
    const sheen = container.querySelector('[aria-hidden] > div');
    expect(sheen).toBeInstanceOf(HTMLElement);
    if (!(sheen instanceof HTMLElement)) throw new Error('Missing title sheen');
    const style = getComputedStyle(sheen);
    expect(style.maskImage).toContain('title.png');
    const band = sheen.firstElementChild;
    if (!(band instanceof HTMLElement)) throw new Error('Missing moving light band');
    const bandStyle = getComputedStyle(band);
    expect(bandStyle.backgroundImage).toContain('linear-gradient');
    expect(bandStyle.animationName).not.toBe('none');
    expect(bandStyle.animationDuration).toBe('10s');
    expect(bandStyle.animationTimingFunction).toBe('linear');
    expect(bandStyle.animationIterationCount).toBe('infinite');
  });
});

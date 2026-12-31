// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { TempHealthOverlay } from './TempHealthOverlay';

const readOverlay = (container: HTMLElement) => {
  const node = container.querySelector('[data-testid="temp-health-overlay"]');
  if (!(node instanceof HTMLElement)) throw new Error('Missing temporary HP overlay');
  return node;
};

afterEach(cleanup);

describe('TempHealthOverlay (issues #8717 and #14549)', () => {
  it.each([
    { hp: 50, temphp: 0, maxhp: 100 },
    { hp: 0, temphp: 50, maxhp: 100 },
    { hp: 50, temphp: 50, maxhp: 0 },
  ])('hides the overlay without live or temporary health: %o', (props) => {
    const { container } = render(<TempHealthOverlay {...props} left />);
    expect(container.firstChild).toBeNull();
  });

  it.each([true, false])('keeps gold inside the slot at full HP (left=%s)', (left) => {
    const { container, rerender } = render(
      <TempHealthOverlay hp={100} temphp={40} maxhp={100} left={left} />,
    );
    const node = readOverlay(container);
    const anchor = left ? 'left' : 'right';
    expect(node.style[anchor]).toBe('0px');
    expect(node.style.width).toBe('40%');
    expect(node.style.transformOrigin).toBe(left ? 'left center' : 'right center');

    // Taking damage must not move the shield into the empty part of the bar.
    rerender(<TempHealthOverlay hp={30} temphp={40} maxhp={100} left={left} />);
    expect(node.style[anchor]).toBe('0px');
    expect(node.style.width).toBe('40%');
    expect(node.style.transform).toBe('scaleX(1)');
  });

  it.each([true, false])('preserves temporary HP above max HP (left=%s)', (left) => {
    const { container } = render(
      <TempHealthOverlay hp={50} temphp={200} maxhp={100} left={left} />,
    );
    const node = readOverlay(container);
    expect(node.style.width).toBe('200%');
    expect(node.style[left ? 'left' : 'right']).toBe('0px');
  });

  it('keeps the underlying HP visible through the gold tint', () => {
    const { container } = render(<TempHealthOverlay hp={50} temphp={50} maxhp={100} left />);
    const opacity = Number.parseFloat(window.getComputedStyle(readOverlay(container)).opacity);
    expect(opacity).toBeLessThan(1);
    expect(opacity).toBeGreaterThan(0.5);
  });
});

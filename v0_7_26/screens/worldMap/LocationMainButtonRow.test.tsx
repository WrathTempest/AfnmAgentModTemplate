// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { LocationMainButtonRow } from './LocationMainButtonRow';

afterEach(() => cleanup());

describe('LocationMainButtonRow (issue #9301)', () => {
  it('sets the same min-width on every wrapper so the buttons stay the same size', () => {
    const scrollWidthDescriptor = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      'scrollWidth',
    );

    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
      get(this: HTMLElement) {
        if (this.textContent === 'ENTER') return 80;
        if (this.textContent === 'EXPLORE (1 DAY)') return 140;
        return 0;
      },
      configurable: true,
    });

    try {
      render(
        <LocationMainButtonRow
          buttons={[
            <button key="enter">ENTER</button>,
            <button key="explore">EXPLORE (1 DAY)</button>,
          ]}
        />,
      );

      const enterBtn = screen.getByText('ENTER') as HTMLElement;
      const exploreBtn = screen.getByText('EXPLORE (1 DAY)') as HTMLElement;

      const enterWrapper = enterBtn.parentElement as HTMLElement;
      const exploreWrapper = exploreBtn.parentElement as HTMLElement;

      expect(enterWrapper.style.minWidth).toBe('240px');
      expect(exploreWrapper.style.minWidth).toBe('240px');
      expect(enterWrapper.style.minWidth).toBe(exploreWrapper.style.minWidth);
    } finally {
      if (scrollWidthDescriptor) {
        Object.defineProperty(HTMLElement.prototype, 'scrollWidth', scrollWidthDescriptor);
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        delete (HTMLElement.prototype as any).scrollWidth;
      }
    }
  });

  it('renders each button with width: 100% so it fills its wrapper', () => {
    render(
      <LocationMainButtonRow
        buttons={[
          <button key="enter">ENTER</button>,
          <button key="explore">EXPLORE (1 DAY)</button>,
        ]}
      />,
    );

    const enterBtn = screen.getByText('ENTER') as HTMLElement;
    const exploreBtn = screen.getByText('EXPLORE (1 DAY)') as HTMLElement;

    const enterStyle = window.getComputedStyle(enterBtn);
    const exploreStyle = window.getComputedStyle(exploreBtn);
    expect(enterStyle.width).toBe('100%');
    expect(exploreStyle.width).toBe('100%');
    expect(enterStyle.height).toBe('60px');
    expect(exploreStyle.height).toBe('60px');
  });

  it('caps matching button widths so long labels can shrink inside the buttons', () => {
    const scrollWidthDescriptor = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      'scrollWidth',
    );

    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
      get() {
        return 500;
      },
      configurable: true,
    });

    try {
      render(
        <LocationMainButtonRow
          buttons={[
            <button key="enter">ENTER</button>,
            <button key="explore">A very long explore label</button>,
          ]}
        />,
      );

      const wrappers = [
        screen.getByText('ENTER').parentElement as HTMLElement,
        screen.getByText('A very long explore label').parentElement as HTMLElement,
      ];

      wrappers.forEach((wrapper) => {
        expect(wrapper.style.width).toBe('390px');
        expect(wrapper.style.minWidth).toBe('390px');
        expect(wrapper.style.maxWidth).toBe('390px');
      });
    } finally {
      if (scrollWidthDescriptor) {
        Object.defineProperty(HTMLElement.prototype, 'scrollWidth', scrollWidthDescriptor);
      } else {
        delete (HTMLElement.prototype as { scrollWidth?: number }).scrollWidth;
      }
    }
  });

  it('sizes buttons nested inside a tooltip wrapper', () => {
    render(
      <LocationMainButtonRow
        buttons={[
          <div key="locked-wrapper">
            <button>LOCKED</button>
          </div>,
          <button key="available">AVAILABLE</button>,
        ]}
      />,
    );

    const lockedButton = screen.getByText('LOCKED') as HTMLElement;
    expect(window.getComputedStyle(lockedButton).width).toBe('100%');
    expect(window.getComputedStyle(lockedButton).height).toBe('60px');
  });
});

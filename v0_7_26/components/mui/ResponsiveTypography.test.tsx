// @vitest-environment jsdom
import React from 'react';
import { SxProps, Theme } from '@mui/material';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ResponsiveTypography } from './ResponsiveTypography';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const styles: SxProps<Theme>[] = [
  [{ fontWeight: 400 }, false, { fontWeight: 700, visibility: 'visible', width: 123, m: 9 }],
  () => ({ fontWeight: 700, visibility: 'visible', width: 123, m: 9 }),
];

it.each(styles)('applies text styles without exposing its hidden sizer', (sx) => {
  const { container } = render(
    <ResponsiveTypography sizeToContent fontSize="120%" sx={sx}>
      Measured text
    </ResponsiveTypography>,
  );
  const text = container.querySelectorAll<HTMLElement>('.MuiTypography-root');
  expect(text).toHaveLength(3);
  const [sizer, ghost, displayed] = text;
  expect(getComputedStyle(sizer).visibility).toBe('hidden');
  expect(getComputedStyle(sizer).width).toBe('0px');
  expect(getComputedStyle(sizer).margin).toBe('0px');
  expect(getComputedStyle(ghost).fontSize).toBe('19.2px');
  expect(getComputedStyle(ghost).margin).toBe('0px');
  expect(getComputedStyle(displayed).fontWeight).toBe('700');
  expect(displayed.style.fontSize).toBe('120%');
});

it('preserves the condition background while fitting the displayed text', () => {
  const { container } = render(
    <ResponsiveTypography
      sizeToContent
      fontSize="120%"
      style={{
        background: 'linear-gradient(0.25turn, cyan, lime)',
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        fontWeight: 600,
      }}
      sx={{ color: 'transparent', textShadow: 'none' }}
    >
      Harmonious
    </ResponsiveTypography>,
  );
  const [sizer, ghost, displayed] = container.querySelectorAll<HTMLElement>('.MuiTypography-root');
  expect(ghost.style.background).toContain('linear-gradient');
  expect(ghost.style.fontWeight).toBe('600');
  expect(displayed.style.background).toContain('linear-gradient');
  expect(displayed.style.backgroundClip).toBe('text');
  expect(displayed.style.fontWeight).toBe('600');
  expect(displayed.style.fontSize).toBe('120%');
  expect(getComputedStyle(sizer).visibility).toBe('hidden');
});

function mockNaturalWidth(getWidth: () => number) {
  const readStyle = window.getComputedStyle.bind(window);
  vi.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
    const style = readStyle(element);
    if (element instanceof HTMLElement && element.style.width === 'max-content') {
      Object.defineProperty(style, 'width', { configurable: true, value: `${getWidth()}px` });
    }
    return style;
  });
}

it('fits a condition name when its natural width includes fractional pixels', () => {
  const naturalWidth = 125.4;
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.style.width === 'max-content' ? Math.round(naturalWidth) : 100;
  });
  mockNaturalWidth(() => naturalWidth);

  const { getAllByText } = render(
    <ResponsiveTypography sizeToContent fontSize="150%" noWrap sx={{ width: '100%' }}>
      Harmonious
    </ResponsiveTypography>,
  );
  const displayedText = getAllByText('Harmonious').find(
    (element) => !element.closest('[aria-hidden]'),
  );
  expect(displayedText).toBeDefined();
  const fittedSize = parseFloat(displayedText?.style.fontSize ?? '150%');
  expect((naturalWidth * fittedSize) / 150).toBeLessThanOrEqual(100);
});

it('does not force layout again for its fitted-size update or unrelated combat updates', () => {
  const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
  mockNaturalWidth(() => 200);
  const view = render(<ResponsiveTypography aria-label="first">A fighter</ResponsiveTypography>);
  expect(width).toHaveBeenCalledOnce();
  view.rerender(<ResponsiveTypography aria-label="next">A fighter</ResponsiveTypography>);
  expect(width).toHaveBeenCalledOnce();
  view.rerender(<ResponsiveTypography aria-label="next">A different fighter</ResponsiveTypography>);
  expect(width).toHaveBeenCalledTimes(2);
});

it('uses the latest fitting settings when a resize or font load changes text metrics', () => {
  const callbacks: (() => void)[] = [];
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        callbacks.push(callback);
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
  let naturalWidth = 200;
  mockNaturalWidth(() => naturalWidth);
  const view = render(<ResponsiveTypography fontSize="100%">A fighter</ResponsiveTypography>);
  view.rerender(<ResponsiveTypography fontSize="150%">A fighter</ResponsiveTypography>);
  naturalWidth = 300;
  act(() => callbacks.at(-1)?.());
  const visible = view
    .getAllByText('A fighter')
    .find((element) => !element.closest('[aria-hidden]'));
  expect(visible?.style.fontSize).toBe('50%');
});

it('keeps mastery text fitted through the row reveal animation and a subsequent update', () => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
  mockNaturalWidth(() => 200);
  const visualBounds = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect');
  visualBounds.mockReturnValue(new DOMRect(0, 0, 260, 24));

  const renderMastery = () => (
    <ResponsiveTypography>
      <span>A long mastery description</span>
    </ResponsiveTypography>
  );
  const view = render(renderMastery());
  const displayedSize = () =>
    view
      .getAllByText('A long mastery description')
      .find((element) => !element.closest('[aria-hidden]'))?.parentElement?.style.fontSize;
  expect(displayedSize()).toBe('50%');

  visualBounds.mockReturnValue(new DOMRect(0, 0, 200, 24));
  view.rerender(renderMastery());
  expect(displayedSize()).toBe('50%');
});

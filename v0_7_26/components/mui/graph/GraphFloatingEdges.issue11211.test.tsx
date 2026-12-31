// @vitest-environment jsdom
// Regression test for issue #11211: travel-days badge overflowed its circle.
import React, { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';

vi.mock('reactflow', () => ({
  useStore: (selector: (store: unknown) => unknown) =>
    selector({
      nodeInternals: new Map([
        [
          'src',
          {
            id: 'src',
            width: 100,
            height: 100,
            position: { x: 0, y: 0 },
            positionAbsolute: { x: 0, y: 0 },
            data: { isCurrent: true },
          },
        ],
        [
          'dst',
          {
            id: 'dst',
            width: 100,
            height: 100,
            position: { x: 200, y: 0 },
            positionAbsolute: { x: 200, y: 0 },
            data: { isCurrent: false },
          },
        ],
      ]),
    }),
  EdgeLabelRenderer: ({ children }: { children: React.ReactNode }) =>
    createElement('div', { 'data-testid': 'edge-label-renderer' }, children),
  getBezierPath: () => [''],
}));

import { MapFloatingEdge } from './GraphFloatingEdges';

const theme = createTheme();

describe('MapFloatingEdge travel-day badge (issue #11211)', () => {
  it('does not overflow the circular background when the label has two digits', () => {
    // jsdom has no layout engine, so stub the natural content width of "71".
    const scrollWidthDescriptor = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      'scrollWidth',
    );
    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
      get(this: HTMLElement) {
        if (this.textContent === '71') return 80;
        return 0;
      },
      configurable: true,
    });

    try {
      const { container } = render(
        createElement(
          ThemeProvider,
          { theme },
          createElement(MapFloatingEdge, {
            id: 'src->dst',
            source: 'src',
            target: 'dst',
            label: '71',
            data: { waypoints: [] },
            sourceX: 0,
            sourceY: 0,
            targetX: 200,
            targetY: 0,
            sourcePosition: undefined as never,
            targetPosition: undefined as never,
          } as never),
        ),
      );

      const labelNode = Array.from(container.querySelectorAll<HTMLElement>('p, span')).find(
        (node) => node.textContent === '71',
      );
      if (!labelNode) {
        throw new Error('expected the two-digit label "71" to be rendered');
      }

      const badgeElement = Array.from(container.querySelectorAll<HTMLElement>('div')).find(
        (element) =>
          element.contains(labelNode) && getComputedStyle(element).borderRadius === '50%',
      );
      if (!badgeElement) throw new Error('expected a circular badge around the travel-days label');
      const badgeWidth = Number.parseFloat(getComputedStyle(badgeElement).width);

      const labelTextWidth = labelNode.scrollWidth;

      expect(labelTextWidth).toBeGreaterThan(0);
      expect(badgeWidth).toBeGreaterThanOrEqual(labelTextWidth);
    } finally {
      if (scrollWidthDescriptor) {
        Object.defineProperty(HTMLElement.prototype, 'scrollWidth', scrollWidthDescriptor);
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        delete (HTMLElement.prototype as any).scrollWidth;
      }
    }
  });
});

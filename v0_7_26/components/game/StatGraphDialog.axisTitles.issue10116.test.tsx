// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { StatGraphDialog, type StatGraphSeries } from './StatGraphDialog';

// Recharts relies on ResizeObserver and laid-out DOM measurements that jsdom
// can't supply, so the chart never paints its SVG. We replace the entire
// recharts namespace with a thin shim that pulls the labels straight out of
// the props the production code passes to XAxis / YAxis and renders them as
// visible text so the test can assert on what actually appears in the DOM.
const xAxisLabelToRender = (label: unknown): string | null => {
  if (!label) return null;
  if (typeof label === 'string') return label;
  if (typeof label === 'object' && label && 'value' in label) {
    return String((label as { value: unknown }).value);
  }
  return null;
};
const yAxisLabelToRender = xAxisLabelToRender;

vi.mock('recharts', () => {
  const XAxis = ({ label, ...rest }: { label?: unknown; [k: string]: unknown }) => {
    const text = xAxisLabelToRender(label);
    return createElement(
      'div',
      { ...rest, 'data-recharts': 'xAxis' },
      text ? createElement('span', { 'data-axis': 'x' }, text) : null,
    );
  };
  const YAxis = ({ label, ...rest }: { label?: unknown; [k: string]: unknown }) => {
    const text = yAxisLabelToRender(label);
    return createElement(
      'div',
      { ...rest, 'data-recharts': 'yAxis' },
      text ? createElement('span', { 'data-axis': 'y' }, text) : null,
    );
  };
  XAxis.displayName = 'XAxis';
  YAxis.displayName = 'YAxis';
  return {
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) =>
      createElement('div', null, children),
    LineChart: ({ children }: { children: React.ReactNode }) =>
      createElement('div', { 'data-recharts': 'lineChart' }, children),
    Line: () => null,
    CartesianGrid: () => null,
    Tooltip: () => null,
    XAxis,
    YAxis,
  };
});

vi.mock('./GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', { 'data-testid': 'stat-graph' }, children),
}));

const series: StatGraphSeries[] = [
  { key: 'strike', label: 'Strike', values: [0, 100, 250, 400, 600] },
  { key: 'slash', label: 'Slash', values: [0, 50, 120, 200, 320] },
];

const renderDialog = (props: Partial<React.ComponentProps<typeof StatGraphDialog>> = {}) =>
  render(
    <StatGraphDialog
      title="Damage by Round"
      legendLabel="Effects"
      pointLabel="Round"
      series={series}
      onClose={() => {}}
      xAxisLabel="Round"
      yAxisLabel="Damage"
      {...props}
    />,
  );

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('StatGraphDialog axis titles (issue #10116)', () => {
  it('renders the x-axis title inside the chart wrapper', () => {
    const { container } = renderDialog();

    expect(container.querySelector('[data-axis="x"]')?.textContent).toBe('Round');
  });

  it('renders the y-axis title inside the chart wrapper', () => {
    const { container } = renderDialog();

    expect(container.querySelector('[data-axis="y"]')?.textContent).toBe('Damage');
  });

  it('omits the axis labels when none are supplied', () => {
    const { container } = renderDialog({ xAxisLabel: undefined, yAxisLabel: undefined });

    expect(container.querySelector('[data-axis="x"]')).toBeNull();
    expect(container.querySelector('[data-axis="y"]')).toBeNull();
  });
});

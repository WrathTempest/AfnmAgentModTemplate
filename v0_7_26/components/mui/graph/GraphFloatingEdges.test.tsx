// @vitest-environment jsdom
import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Position, type Node, type ReactFlowState } from 'reactflow';
import { MapFloatingEdge, MapFloatingEdgeLabel } from './GraphFloatingEdges';
import { getMapEdgePath } from './mapEdgeGeometry';

type MapNode = Node<{ isCurrent: boolean; location: { name: string } }>;
const nodes = vi.hoisted(() => new Map<string, MapNode>());
vi.mock('reactflow', async (importOriginal) => ({
  ...(await importOriginal<typeof import('reactflow')>()),
  useStore: (selector: (state: Pick<ReactFlowState, 'nodeInternals'>) => MapNode | undefined) =>
    selector({ nodeInternals: nodes }),
  EdgeLabelRenderer: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
}));

afterEach(() => {
  cleanup();
  nodes.clear();
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

function edge(current: 'source' | 'target' | undefined, canvas = false) {
  for (const [id, x] of [
    ['source', 0],
    ['target', 400],
  ] satisfies [string, number][]) {
    nodes.set(id, {
      id,
      position: { x, y: 0 },
      positionAbsolute: { x, y: 0 },
      width: 130,
      height: 130,
      data: { isCurrent: current === id, location: { name: id } },
    });
    const marker = document.createElement('div');
    marker.className = 'react-flow__node';
    marker.dataset.id = id;
    const label = document.createElement('span');
    label.id = 'locationName';
    marker.append(label);
    document.body.append(marker);
  }
  const Component = canvas ? MapFloatingEdgeLabel : MapFloatingEdge;
  render(
    <Component
      id="route"
      source="source"
      target="target"
      sourceX={0}
      sourceY={0}
      targetX={400}
      targetY={0}
      sourcePosition={Position.Top}
      targetPosition={Position.Top}
      label="7"
    />,
  );
}

it('does not read layout for routes that have no distance badge', () => {
  const bounds = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect');
  edge(undefined);
  expect(screen.queryByText('7')).toBeNull();
  expect(bounds).not.toHaveBeenCalled();
});

it.each(['source', 'target'] as const)('keeps the %s travel badge with canvas strokes', (end) => {
  edge(end, true);
  expect(screen.getByText('7')).toBeTruthy();
  expect(document.querySelector('path[stroke-dasharray]')).toBeNull();
});

it('uses the same curve for the canvas and SVG routes', () => {
  edge(undefined);
  const source = nodes.get('source');
  const target = nodes.get('target');
  if (!source || !target) throw new Error('Missing route nodes');
  expect(getMapEdgePath(source, target, 'route', undefined)).toBe(
    document.querySelector('path')?.getAttribute('d'),
  );
});

it.each(['source', 'target'] as const)(
  'preserves the badge measurement for the current %s',
  (end) => {
    const bounds = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect');
    edge(end);
    expect(screen.getByText('7')).toBeTruthy();
    expect(bounds).toHaveBeenCalledTimes(2);
  },
);

it.each([
  ['source', 'normal'],
  ['target', 'reverse'],
] as const)('animates both route strokes away from the current %s with CSS', (end, direction) => {
  edge(end);
  const strokes = document.querySelectorAll<SVGPathElement>('path.map-route-flow');
  expect(strokes).toHaveLength(2);
  for (const stroke of strokes) {
    expect(stroke.style.animationDirection).toBe(direction);
    expect(stroke.getAttribute('stroke-dasharray')).toBe('22 20');
  }
  expect(document.querySelector('animate')).toBeNull();
});

it('keeps routes disconnected from the current location static', () => {
  edge(undefined);
  expect(document.querySelector('.map-route-flow, animate')).toBeNull();
});

it.each(['source', 'target', undefined] satisfies ('source' | 'target' | undefined)[])(
  'keeps route contrast without rasterizing shadow filters for current %s',
  (current) => {
    edge(current);
    const strokes = document.querySelectorAll<SVGPathElement>('path[stroke-dasharray]');
    expect(strokes).toHaveLength(2);
    const [outline, route] = strokes;
    expect(outline.getAttribute('stroke')).not.toBe(route.getAttribute('stroke'));
    expect(Number(outline.getAttribute('stroke-width'))).toBeGreaterThan(
      Number(route.getAttribute('stroke-width')),
    );
    for (const stroke of strokes) expect(stroke.hasAttribute('filter')).toBe(false);
  },
);
